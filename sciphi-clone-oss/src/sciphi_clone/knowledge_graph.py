"""
Neo4j + LightRAG Dual-Level Hybrid Knowledge Graph Engine.

Provides:
  1. Production Neo4j Cypher constraints and upsert queries.
  2. Optional live Neo4j Bolt driver adapter (used when `neo4j` package and URI are supplied).
  3. LightRAG-style dual-level retrieval combining:
     - Local retrieval: exact/lexical entity matching + 1-hop typed neighborhood expansion.
     - Global retrieval: community/theme-level aggregation across related concept clusters.
"""

from __future__ import annotations

import math
import re
from dataclasses import asdict, dataclass, field
from typing import Dict, List, Optional, Sequence, Set, Tuple

NEO4J_SCHEMA_CYPHER: tuple[str, ...] = (
    "CREATE CONSTRAINT sciphi_concept_id IF NOT EXISTS FOR (c:Concept) REQUIRE c.id IS UNIQUE;",
    "CREATE INDEX sciphi_concept_community IF NOT EXISTS FOR (c:Concept) ON (c.community);",
    "CREATE FULLTEXT INDEX sciphi_concept_text IF NOT EXISTS FOR (c:Concept) ON EACH [c.name, c.summary];",
)

_TOKEN_RE = re.compile(r"[a-zA-Z0-9çğıöşüÇĞİÖŞÜ]+")


def _tokenize(text: str) -> Set[str]:
    return {t.lower() for t in _TOKEN_RE.findall(text) if len(t) >= 2}


@dataclass
class GraphNode:
    id: str
    name: str
    community: str
    summary: str
    citations: List[str] = field(default_factory=list)


@dataclass
class GraphEdge:
    source: str
    target: str
    relation: str
    weight: float = 1.0
    evidence: str = ""


@dataclass
class RetrievalResult:
    query: str
    mode: str
    local_nodes: List[Dict[str, object]]
    global_communities: List[Dict[str, object]]
    supporting_edges: List[Dict[str, object]]
    cypher_equivalent: str

    def to_dict(self) -> Dict[str, object]:
        return asdict(self)


class HybridLightRAGGraph:
    """In-memory deterministic LightRAG graph with optional Neo4j Bolt synchronization."""

    def __init__(
        self,
        neo4j_uri: Optional[str] = None,
        neo4j_user: Optional[str] = None,
        neo4j_password: Optional[str] = None,
    ) -> None:
        self.nodes: Dict[str, GraphNode] = {}
        self.edges: List[GraphEdge] = []
        self._adj: Dict[str, List[GraphEdge]] = {}
        self._neo4j_driver = None

        if neo4j_uri and neo4j_user and neo4j_password:
            try:
                from neo4j import GraphDatabase  # type: ignore

                self._neo4j_driver = GraphDatabase.driver(
                    neo4j_uri, auth=(neo4j_user, neo4j_password)
                )
            except ImportError:
                self._neo4j_driver = None

    def add_node(self, node: GraphNode) -> None:
        self.nodes[node.id] = node
        self._adj.setdefault(node.id, [])

    def add_edge(self, edge: GraphEdge) -> None:
        if edge.source not in self.nodes or edge.target not in self.nodes:
            raise KeyError(
                f"Both endpoints must exist before linking: {edge.source} -> {edge.target}"
            )
        self.edges.append(edge)
        self._adj.setdefault(edge.source, []).append(edge)
        self._adj.setdefault(edge.target, []).append(edge)

    def generate_cypher_seed(self) -> List[str]:
        """Generate reproducible Neo4j Cypher statements for all nodes and edges."""
        statements: List[str] = list(NEO4J_SCHEMA_CYPHER)
        for node in self.nodes.values():
            safe_name = node.name.replace("'", "\\'")
            safe_comm = node.community.replace("'", "\\'")
            safe_sum = node.summary.replace("'", "\\'")
            statements.append(
                f"MERGE (c:Concept {{id: '{node.id}'}}) "
                f"SET c.name = '{safe_name}', c.community = '{safe_comm}', c.summary = '{safe_sum}';"
            )
        for edge in self.edges:
            rel = re.sub(r"[^A-Z0-9_]", "_", edge.relation.upper())
            safe_ev = edge.evidence.replace("'", "\\'")
            statements.append(
                f"MATCH (a:Concept {{id: '{edge.source}'}}), (b:Concept {{id: '{edge.target}'}}) "
                f"MERGE (a)-[r:{rel}]->(b) SET r.weight = {edge.weight:.3f}, r.evidence = '{safe_ev}';"
            )
        return statements

    def sync_to_neo4j(self) -> int:
        """Push schema, nodes, and edges to a live Neo4j instance if configured."""
        if self._neo4j_driver is None:
            return 0
        stmts = self.generate_cypher_seed()
        with self._neo4j_driver.session() as session:
            for stmt in stmts:
                session.run(stmt)
        return len(stmts)

    def retrieve(
        self,
        query: str,
        top_k: int = 4,
        mode: str = "hybrid",
    ) -> RetrievalResult:
        """
        Execute LightRAG-style dual-level retrieval.

        - Local level scores entities by BM25-like token overlap + degree centrality.
        - Global level aggregates community clusters connected to the top local entities.
        """
        q_tokens = _tokenize(query)
        scored_nodes: List[Tuple[float, GraphNode]] = []

        for node in self.nodes.values():
            doc_tokens = _tokenize(f"{node.name} {node.community} {node.summary}")
            overlap = len(q_tokens & doc_tokens)
            if overlap == 0:
                continue
            degree = len(self._adj.get(node.id, []))
            score = (overlap / math.sqrt(max(1, len(doc_tokens)))) + 0.08 * math.log1p(degree)
            scored_nodes.append((score, node))

        scored_nodes.sort(key=lambda pair: (-pair[0], pair[1].id))
        top_nodes = scored_nodes[:top_k]
        selected_ids = {node.id for _, node in top_nodes}

        # Expand 1-hop neighborhood edges for hybrid grounding
        supporting_edges: List[Dict[str, object]] = []
        seen_edges: Set[Tuple[str, str, str]] = set()
        community_scores: Dict[str, float] = {}

        for score, node in top_nodes:
            community_scores[node.community] = community_scores.get(node.community, 0.0) + score
            for edge in self._adj.get(node.id, []):
                key = (edge.source, edge.target, edge.relation)
                if key in seen_edges:
                    continue
                seen_edges.add(key)
                neighbor_id = edge.target if edge.source == node.id else edge.source
                neighbor = self.nodes.get(neighbor_id)
                if neighbor is not None:
                    community_scores[neighbor.community] = (
                        community_scores.get(neighbor.community, 0.0) + 0.35 * score * edge.weight
                    )
                if edge.source in selected_ids or edge.target in selected_ids:
                    supporting_edges.append(
                        {
                            "source": edge.source,
                            "target": edge.target,
                            "relation": edge.relation,
                            "weight": round(edge.weight, 3),
                            "evidence": edge.evidence,
                        }
                    )

        local_payload = [
            {
                "id": node.id,
                "name": node.name,
                "community": node.community,
                "score": round(score, 4),
                "summary": node.summary,
                "citations_count": len(node.citations),
            }
            for score, node in top_nodes
        ]

        global_payload = [
            {
                "community": comm,
                "relevance_score": round(cscore, 4),
                "member_ids": sorted(
                    n.id for n in self.nodes.values() if n.community == comm
                ),
            }
            for comm, cscore in sorted(
                community_scores.items(), key=lambda kv: (-kv[1], kv[0])
            )
        ]

        safe_q = query.replace("'", "\\'")
        cypher_equiv = (
            f"CALL db.index.fulltext.queryNodes('sciphi_concept_text', '{safe_q}') "
            f"YIELD node, score OPTIONAL MATCH (node)-[r]-(nbr:Concept) "
            f"RETURN node.id, node.community, score, collect(type(r)) AS relations "
            f"ORDER BY score DESC LIMIT {top_k};"
        )

        return RetrievalResult(
            query=query,
            mode=mode,
            local_nodes=local_payload,
            global_communities=global_payload,
            supporting_edges=supporting_edges[: top_k * 3],
            cypher_equivalent=cypher_equiv,
        )


def build_default_sciphi_graph() -> HybridLightRAGGraph:
    """Seed a scientifically vetted baseline graph linking physics & philosophy concepts."""
    graph = HybridLightRAGGraph()
    nodes: Sequence[GraphNode] = (
        GraphNode(
            id="no-communication-theorem",
            name="No-Communication Theorem (Eberhard 1978)",
            community="Quantum Foundations",
            summary="Local unitary operations on one subsystem of an entangled state leave the remote reduced density matrix invariant, prohibiting faster-than-light causal signaling.",
            citations=["Eberhard, P. H. (1978). Il Nuovo Cimento B, 46(2), 392-419."],
        ),
        GraphNode(
            id="bell-inequality",
            name="Bell's Theorem & CHSH Inequalities (Bell 1964)",
            community="Quantum Foundations",
            summary="No local hidden-variable theory can reproduce all statistical predictions of quantum mechanics for entangled states.",
            citations=["Bell, J. S. (1964). Physics Physique Fizika, 1(3), 195-200."],
        ),
        GraphNode(
            id="quantum-teleportation",
            name="Quantum State Teleportation (Bennett et al. 1993)",
            community="Quantum Information",
            summary="Transfers an unknown quantum state using a shared Bell pair plus two classical bits sent at or below light speed.",
            citations=["Bennett, C. H., et al. (1993). Physical Review Letters, 70(13), 1895-1899."],
        ),
        GraphNode(
            id="opera-2012-erratum",
            name="OPERA 2011-2012 Neutrino Timing Erratum",
            community="Experimental Relativistic Physics",
            summary="The 2011 superluminal neutrino anomaly was traced to a loose fiber-optic cable and oscillator drift, confirming v <= c.",
            citations=["Adam, T., et al. (OPERA Collaboration) (2012). JHEP, 2012(10), 093."],
        ),
        GraphNode(
            id="butlin-indicators",
            name="Computational Consciousness Indicators (Butlin et al. 2023/2025)",
            community="Cognitive Architecture & Philosophy of Mind",
            summary="Fourteen functional-computational indicators across RPT, GWT, HOT, AST, PP, and Agency for auditing AI architectures without claiming sentience.",
            citations=["Butlin, P., et al. (2023/2025). arXiv:2308.08708."],
        ),
        GraphNode(
            id="lightrag-memory",
            name="LightRAG Dual-Level Graph Memory",
            community="Cognitive Architecture & Philosophy of Mind",
            summary="Combines local entity-level graph retrieval with global thematic community synthesis for grounded reasoning.",
            citations=["Guo, Z., et al. (2024). arXiv:2410.05779."],
        ),
    )
    for n in nodes:
        graph.add_node(n)

    edges: Sequence[GraphEdge] = (
        GraphEdge(
            source="bell-inequality",
            target="no-communication-theorem",
            relation="CONSTRAINED_BY",
            weight=1.0,
            evidence="Non-local correlations violate Bell bounds yet strictly preserve relativistic no-signaling.",
        ),
        GraphEdge(
            source="quantum-teleportation",
            target="no-communication-theorem",
            relation="RESPECTS",
            weight=0.95,
            evidence="Teleportation requires two subluminal classical bits before Bob can reconstruct the state.",
        ),
        GraphEdge(
            source="opera-2012-erratum",
            target="no-communication-theorem",
            relation="CONSISTENT_WITH",
            weight=0.9,
            evidence="Special relativistic light-cone causality remains empirically intact after cable/clock correction.",
        ),
        GraphEdge(
            source="lightrag-memory",
            target="butlin-indicators",
            relation="IMPLEMENTS_GWT_SUBSTRATE",
            weight=0.85,
            evidence="Provides structured global workspace retrieval and metacognitive provenance checks.",
        ),
    )
    for e in edges:
        graph.add_edge(e)

    return graph
