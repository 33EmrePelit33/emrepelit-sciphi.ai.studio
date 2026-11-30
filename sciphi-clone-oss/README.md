# SciPhi-Clone — Open-Source Cognitive Architecture & Verification Prototype

**Repository target:** `https://github.com/emrepelit109/sciphi-clone`  
**Author:** Emre Pelit (Independent Philosophy of Science & Software Engineering Researcher)  
**License:** MIT  

## Scientific Scope & Epistemic Boundaries

`sciphi-clone` is a **testable open-source engineering prototype** — NOT a claim of artificial sentience, machine consciousness, or faster-than-light quantum communication. Specifically:

1. **Consciousness Indicator Rubric (`consciousness_indicators.py`)**: Implements the 14 computational indicator properties across 6 neuroscientific theories reviewed in Butlin et al. (2023; updated 2025, *Trends in Cognitive Sciences*). Evaluating architectural indicators measures functional-computational structural parallels; it does **not** prove phenomenal consciousness (qualia).
2. **Neo4j / LightRAG Hybrid Graph (`knowledge_graph.py`)**: Provides production Neo4j Cypher schema generation, an optional `neo4j` Bolt driver adapter, and a LightRAG-inspired dual-level (local entity neighborhood + global community) hybrid retriever with a deterministic in-memory backend for offline verification.
3. **Qiskit / OpenQASM 3.0 Verification (`quantum_circuit.py`)**: Synthesizes valid OpenQASM 3.0 quantum circuits (Bell $\Phi^+$, 3-qubit GHZ, and 3-qubit quantum teleportation with explicit classical bits) and includes an exact statevector + reduced-density-matrix verifier demonstrating the **No-Communication Theorem** (Eberhard, 1978; Ghirardi et al., 1980): remote unitary operations on qubit $B$ never alter Alice's reduced density matrix $\rho_A = \mathrm{Tr}_B(\rho_{AB})$.

## Quick Start

```bash
# Run the full unit test suite (standard library unittest or pytest)
PYTHONPATH=src python3 -m unittest discover -s tests -v

# Reproduce the benchmark dataset & SHA-256 digest
PYTHONPATH=src python3 experiments/run_experiment.py
```

## Optional Production Backends

```bash
pip install -e ".[neo4j,quantum,dev]"
pytest -v
```

## Primary References

- Butlin, P., Long, R., Elmoznino, E., Bengio, Y., Birch, J., Constant, A., Deane, G., Fleming, S. M., Frith, C., Ji, X., Kanai, R., Klein, C., Lindsay, G., Michel, M., Mudrik, L., Peters, M. A. K., Schwitzgebel, E., Simon, J., & VanRullen, R. (2023/2025). *Consciousness in Artificial Intelligence: Insights from the Science of Consciousness*. arXiv:2308.08708 / *Trends in Cognitive Sciences*.
- Guo, Z., Xia, L., Yu, Y., Ao, T., & Huang, C. (2024). *LightRAG: Simple and Fast Retrieval-Augmented Generation*. arXiv:2410.05779.
- Eberhard, P. H. (1978). *Bell's theorem and the different concepts of locality*. Il Nuovo Cimento B, 46(2), 392–419.
- Nielsen, M. A., & Chuang, I. L. (2010). *Quantum Computation and Quantum Information*. Cambridge University Press.
