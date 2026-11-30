"""Reproducible benchmark runner for SciPhi-Clone open-source prototype."""

from __future__ import annotations

import hashlib
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from sciphi_clone.consciousness_indicators import (
    ArchitectureEvidence,
    evaluate_architecture,
)
from sciphi_clone.knowledge_graph import build_default_sciphi_graph
from sciphi_clone.quantum_circuit import (
    build_bell_phi_plus,
    build_ghz_state,
    build_teleportation_circuit,
    verify_no_communication_theorem,
)


def run_benchmark() -> dict:
    # 1. Honest audit of the current SciPhi-Clone v0.2.0 open-source prototype
    evidence = [
        ArchitectureEvidence(
            "GWT-1", 0.5, "Separate retrieval, indicator-audit, and quantum verification modules.", "src/sciphi_clone/"
        ),
        ArchitectureEvidence(
            "GWT-2", 0.5, "Top-k hybrid retrieval bottleneck selects bounded context set.", "knowledge_graph.py:retrieve"
        ),
        ArchitectureEvidence(
            "HOT-2", 0.5, "Deterministic verification checks catch physical invariant violations.", "quantum_circuit.py:verify_no_communication_theorem"
        ),
        ArchitectureEvidence(
            "PP-1", 0.0, "No hierarchical predictive-coding neural weights implemented yet.", ""
        ),
    ]
    audit = evaluate_architecture("SciPhi-Clone OSS Prototype v0.2.0", evidence)

    # 2. Neo4j / LightRAG dual-level retrieval experiment
    graph = build_default_sciphi_graph()
    retrieval_q1 = graph.retrieve("quantum entanglement no communication teleportation", top_k=3)
    retrieval_q2 = graph.retrieve("OPERA neutrino anomaly causality", top_k=2)

    # 3. Qiskit / OpenQASM 3.0 circuit & No-Communication Theorem numerical proof
    bell = build_bell_phi_plus()
    ghz = build_ghz_state(3)
    teleport = build_teleportation_circuit()
    no_comm = verify_no_communication_theorem()

    payload = {
        "benchmark_version": "0.2.0",
        "reproducibility_seed": "deterministic-exact-arithmetic",
        "consciousness_indicator_audit": audit.to_dict(),
        "lightrag_neo4j_benchmark": {
            "total_nodes": len(graph.nodes),
            "total_edges": len(graph.edges),
            "cypher_seed_statements": len(graph.generate_cypher_seed()),
            "query_quantum_foundations": retrieval_q1.to_dict(),
            "query_opera_erratum": retrieval_q2.to_dict(),
        },
        "quantum_openqasm_benchmark": {
            "bell_phi_plus": bell.to_dict(),
            "ghz_3": ghz.to_dict(),
            "teleportation": teleport.to_dict(),
            "no_communication_proof": no_comm,
        },
    }

    canonical_json = json.dumps(payload, sort_keys=True, ensure_ascii=False)
    digest = hashlib.sha256(canonical_json.encode("utf-8")).hexdigest()
    payload["sha256_integrity_digest"] = digest
    return payload


if __name__ == "__main__":
    result = run_benchmark()
    out_path = ROOT / "experiments" / "reproducible_benchmark.json"
    out_path.write_text(
        json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(f"Benchmark written to {out_path}")
    print(f"SHA-256 Digest: {result['sha256_integrity_digest']}")
    print(
        f"No-Communication Verified: {result['quantum_openqasm_benchmark']['no_communication_proof']['no_signaling_verified']}"
    )
    print(
        f"Butlin et al. Alignment Ratio (Honest Prototype Audit): {result['consciousness_indicator_audit']['overall_alignment_ratio']}"
    )
