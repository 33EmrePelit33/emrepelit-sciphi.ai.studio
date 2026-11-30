"""Unit test suite for SciPhi-Clone open-source prototype (unittest & pytest compatible)."""

from __future__ import annotations

import math
import unittest

from sciphi_clone.consciousness_indicators import (
    BUTLIN_INDICATORS,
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


class TestConsciousnessIndicators(unittest.TestCase):
    def test_rubric_contains_14_indicators_across_6_theories(self) -> None:
        self.assertEqual(len(BUTLIN_INDICATORS), 14)
        theories = {ind.theory for ind in BUTLIN_INDICATORS}
        self.assertEqual(theories, {"RPT", "GWT", "HOT", "AST", "PP", "AE"})

    def test_honest_evaluation_and_disclaimer(self) -> None:
        report = evaluate_architecture(
            "TestPrototype",
            [
                ArchitectureEvidence("GWT-1", 1.0, "Parallel modules"),
                ArchitectureEvidence("HOT-2", 0.5, "Partial monitoring"),
            ],
        )
        self.assertEqual(report.implemented_full, 1)
        self.assertEqual(report.implemented_partial, 1)
        self.assertEqual(report.absent, 12)
        self.assertAlmostEqual(report.overall_alignment_ratio, round(1.5 / 14.0, 4))
        self.assertIn("does NOT constitute evidence of phenomenal consciousness", report.epistemic_disclaimer)

    def test_invalid_score_raises(self) -> None:
        with self.assertRaises(ValueError):
            ArchitectureEvidence("GWT-1", 1.5, "Invalid")


class TestHybridLightRAGGraph(unittest.TestCase):
    def test_dual_level_retrieval_and_cypher_generation(self) -> None:
        graph = build_default_sciphi_graph()
        cypher = graph.generate_cypher_seed()
        self.assertGreaterEqual(len(cypher), 10)
        self.assertTrue(any("CREATE CONSTRAINT" in s for s in cypher))

        res = graph.retrieve("quantum entanglement no communication", top_k=3)
        self.assertGreaterEqual(len(res.local_nodes), 1)
        self.assertEqual(res.local_nodes[0]["id"], "no-communication-theorem")
        self.assertGreaterEqual(len(res.global_communities), 1)
        self.assertGreaterEqual(len(res.supporting_edges), 1)


class TestQuantumCircuitVerifier(unittest.TestCase):
    def test_bell_phi_plus_probabilities(self) -> None:
        bell = build_bell_phi_plus()
        self.assertIn("OPENQASM 3.0;", bell.openqasm3)
        self.assertAlmostEqual(bell.probabilities["00"], 0.5, places=6)
        self.assertAlmostEqual(bell.probabilities["11"], 0.5, places=6)
        self.assertAlmostEqual(sum(bell.probabilities.values()), 1.0, places=6)

    def test_ghz_3_probabilities(self) -> None:
        ghz = build_ghz_state(3)
        self.assertAlmostEqual(ghz.probabilities["000"], 0.5, places=6)
        self.assertAlmostEqual(ghz.probabilities["111"], 0.5, places=6)

    def test_teleportation_contains_classical_channel(self) -> None:
        tp = build_teleportation_circuit(math.pi / 4.0)
        self.assertIn("c_alice", tp.openqasm3)
        self.assertIn("if (c_alice[1] == 1) x q[2];", tp.openqasm3)
        self.assertAlmostEqual(sum(tp.probabilities.values()), 1.0, places=6)

    def test_no_communication_theorem_holds_exactly(self) -> None:
        proof = verify_no_communication_theorem()
        self.assertTrue(proof["no_signaling_verified"])
        self.assertLess(proof["max_delta_across_all_remote_unitaries"], 1e-12)
        for check in proof["checks"]:
            self.assertTrue(check["invariant"])
            self.assertAlmostEqual(check["alice_p0"], 0.5, places=6)
            self.assertAlmostEqual(check["alice_p1"], 0.5, places=6)


if __name__ == "__main__":
    unittest.main()
