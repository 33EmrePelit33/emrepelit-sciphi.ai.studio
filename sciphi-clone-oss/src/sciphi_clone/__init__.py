"""SciPhi-Clone open-source cognitive architecture & verification prototype."""

from .consciousness_indicators import (
    BUTLIN_INDICATORS,
    ArchitectureEvidence,
    IndicatorAuditReport,
    evaluate_architecture,
)
from .knowledge_graph import (
    GraphEdge,
    GraphNode,
    HybridLightRAGGraph,
    NEO4J_SCHEMA_CYPHER,
    RetrievalResult,
)
from .quantum_circuit import (
    QuantumCircuitSpec,
    build_bell_phi_plus,
    build_ghz_state,
    build_teleportation_circuit,
    verify_no_communication_theorem,
)

__all__ = [
    "BUTLIN_INDICATORS",
    "ArchitectureEvidence",
    "IndicatorAuditReport",
    "evaluate_architecture",
    "GraphEdge",
    "GraphNode",
    "HybridLightRAGGraph",
    "NEO4J_SCHEMA_CYPHER",
    "RetrievalResult",
    "QuantumCircuitSpec",
    "build_bell_phi_plus",
    "build_ghz_state",
    "build_teleportation_circuit",
    "verify_no_communication_theorem",
]
