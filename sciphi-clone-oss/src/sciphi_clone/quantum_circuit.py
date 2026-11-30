"""
Qiskit-Compatible & OpenQASM 3.0 Quantum Circuit Verifier.

Synthesizes valid OpenQASM 3.0 circuits and runs an exact pure-Python
complex statevector & partial-trace density matrix simulator.

Includes a formal numerical verification of the No-Communication Theorem:
for a maximally entangled Bell state |Phi+>, applying arbitrary local unitary
gates U_B (X, Y, Z, H, R_y(theta)) on qubit B NEVER alters Alice's reduced
density matrix rho_A = Tr_B(|psi><psi|).
"""

from __future__ import annotations

import cmath
import math
from dataclasses import asdict, dataclass
from typing import Dict, List, Sequence, Tuple

Complex = complex
Matrix2x2 = Tuple[Tuple[Complex, Complex], Tuple[Complex, Complex]]

SQRT1_2 = 1.0 / math.sqrt(2.0)

GATE_H: Matrix2x2 = ((SQRT1_2, SQRT1_2), (SQRT1_2, -SQRT1_2))
GATE_X: Matrix2x2 = ((0j, 1 + 0j), (1 + 0j, 0j))
GATE_Y: Matrix2x2 = ((0j, -1j), (1j, 0j))
GATE_Z: Matrix2x2 = ((1 + 0j, 0j), (0j, -1 + 0j))


def gate_ry(theta: float) -> Matrix2x2:
    c = math.cos(theta / 2.0)
    s = math.sin(theta / 2.0)
    return ((complex(c, 0.0), complex(-s, 0.0)), (complex(s, 0.0), complex(c, 0.0)))


def apply_single_qubit_gate(
    state: Sequence[Complex],
    num_qubits: int,
    target: int,
    gate: Matrix2x2,
) -> List[Complex]:
    """Apply a 2x2 unitary gate to `target` (qubit 0 = most significant bit)."""
    out = list(state)
    bit = 1 << (num_qubits - 1 - target)
    n_states = 1 << num_qubits
    for idx in range(n_states):
        if (idx & bit) == 0:
            i0 = idx
            i1 = idx | bit
            a0, a1 = state[i0], state[i1]
            out[i0] = gate[0][0] * a0 + gate[0][1] * a1
            out[i1] = gate[1][0] * a0 + gate[1][1] * a1
    return out


def apply_cnot(
    state: Sequence[Complex],
    num_qubits: int,
    control: int,
    target: int,
) -> List[Complex]:
    """Apply CNOT with given control and target qubit indices."""
    out = list(state)
    c_bit = 1 << (num_qubits - 1 - control)
    t_bit = 1 << (num_qubits - 1 - target)
    n_states = 1 << num_qubits
    for idx in range(n_states):
        if (idx & c_bit) != 0 and (idx & t_bit) == 0:
            i0 = idx
            i1 = idx | t_bit
            out[i0], out[i1] = state[i1], state[i0]
    return out


def measurement_probabilities(state: Sequence[Complex], num_qubits: int) -> Dict[str, float]:
    """Compute exact Born-rule computational basis probabilities."""
    probs: Dict[str, float] = {}
    for idx, amp in enumerate(state):
        p = (amp.real * amp.real) + (amp.imag * amp.imag)
        if p > 1e-12:
            probs[format(idx, f"0{num_qubits}b")] = round(p, 8)
    return probs


def reduced_density_matrix_qubit0(state: Sequence[Complex]) -> Matrix2x2:
    """Compute partial trace rho_A = Tr_B(|psi><psi|) for a 2-qubit pure state."""
    if len(state) != 4:
        raise ValueError("Expected 2-qubit statevector of length 4.")
    a00, a01, a10, a11 = state
    r00 = a00 * a00.conjugate() + a01 * a01.conjugate()
    r01 = a00 * a10.conjugate() + a01 * a11.conjugate()
    r10 = a10 * a00.conjugate() + a11 * a01.conjugate()
    r11 = a10 * a10.conjugate() + a11 * a11.conjugate()
    return ((r00, r01), (r10, r11))


@dataclass
class QuantumCircuitSpec:
    name: str
    num_qubits: int
    openqasm3: str
    probabilities: Dict[str, float]
    physics_note: str
    qiskit_available: bool

    def to_dict(self) -> Dict[str, object]:
        return asdict(self)


def _is_qiskit_installed() -> bool:
    try:
        import qiskit  # type: ignore  # noqa: F401

        return True
    except ImportError:
        return False


def build_bell_phi_plus() -> QuantumCircuitSpec:
    """Build and simulate the maximally entangled Bell state |Phi+> = (|00> + |11>)/sqrt(2)."""
    state = [1.0 + 0j, 0j, 0j, 0j]
    state = apply_single_qubit_gate(state, 2, 0, GATE_H)
    state = apply_cnot(state, 2, 0, 1)
    qasm = "\n".join(
        [
            "OPENQASM 3.0;",
            'include "stdgates.inc";',
            "qubit[2] q;",
            "bit[2] c;",
            "h q[0];",
            "cx q[0], q[1];",
            "c = measure q;",
        ]
    )
    return QuantumCircuitSpec(
        name="Bell State |Phi+>",
        num_qubits=2,
        openqasm3=qasm,
        probabilities=measurement_probabilities(state, 2),
        physics_note=(
            "Produces maximally correlated outcomes P(00)=0.5, P(11)=0.5. "
            "Each individual marginal remains P(0)=0.5, P(1)=0.5 regardless of remote operations."
        ),
        qiskit_available=_is_qiskit_installed(),
    )


def build_ghz_state(num_qubits: int = 3) -> QuantumCircuitSpec:
    """Build and simulate an N-qubit GHZ state (|0...0> + |1...1>)/sqrt(2)."""
    if num_qubits < 2 or num_qubits > 8:
        raise ValueError("num_qubits must be between 2 and 8.")
    state = [0j] * (1 << num_qubits)
    state[0] = 1.0 + 0j
    state = apply_single_qubit_gate(state, num_qubits, 0, GATE_H)
    cx_lines = []
    for target in range(1, num_qubits):
        state = apply_cnot(state, num_qubits, 0, target)
        cx_lines.append(f"cx q[0], q[{target}];")
    qasm = "\n".join(
        [
            "OPENQASM 3.0;",
            'include "stdgates.inc";',
            f"qubit[{num_qubits}] q;",
            f"bit[{num_qubits}] c;",
            "h q[0];",
            *cx_lines,
            "c = measure q;",
        ]
    )
    return QuantumCircuitSpec(
        name=f"{num_qubits}-Qubit GHZ State",
        num_qubits=num_qubits,
        openqasm3=qasm,
        probabilities=measurement_probabilities(state, num_qubits),
        physics_note="Multipartite entangled state demonstrating non-classical GHZ correlations without superluminal signaling.",
        qiskit_available=_is_qiskit_installed(),
    )


def build_teleportation_circuit(theta: float = math.pi / 3.0) -> QuantumCircuitSpec:
    """
    Build the standard 3-qubit quantum teleportation circuit (Bennett et al., 1993).

    Explicitly includes the 2-bit classical communication channel required to apply
    conditional X and Z corrections on Bob's qubit q[2], preserving causality (v <= c).
    """
    state = [0j] * 8
    state[0] = 1.0 + 0j
    # Prepare arbitrary state |psi> = R_y(theta)|0> on q[0]
    state = apply_single_qubit_gate(state, 3, 0, gate_ry(theta))
    # Create Bell pair between Alice q[1] and Bob q[2]
    state = apply_single_qubit_gate(state, 3, 1, GATE_H)
    state = apply_cnot(state, 3, 1, 2)
    # Alice Bell-basis entangling step
    state = apply_cnot(state, 3, 0, 1)
    state = apply_single_qubit_gate(state, 3, 0, GATE_H)

    qasm = "\n".join(
        [
            "OPENQASM 3.0;",
            'include "stdgates.inc";',
            "qubit[3] q;",
            "bit[2] c_alice;",
            "bit c_bob;",
            f"ry({theta:.6f}) q[0];",
            "h q[1];",
            "cx q[1], q[2];",
            "cx q[0], q[1];",
            "h q[0];",
            "c_alice[0] = measure q[0];",
            "c_alice[1] = measure q[1];",
            "// Subluminal classical communication (2 bits) required for state recovery:",
            "if (c_alice[1] == 1) x q[2];",
            "if (c_alice[0] == 1) z q[2];",
            "c_bob = measure q[2];",
        ]
    )
    return QuantumCircuitSpec(
        name="Quantum Teleportation (with Classical 2-Bit Channel)",
        num_qubits=3,
        openqasm3=qasm,
        probabilities=measurement_probabilities(state, 3),
        physics_note=(
            "Quantum teleportation transfers a quantum state only AFTER Alice sends 2 classical "
            "bits to Bob at speed <= c. Without classical bits, Bob's state is maximally mixed (I/2)."
        ),
        qiskit_available=_is_qiskit_installed(),
    )


def verify_no_communication_theorem() -> Dict[str, object]:
    """
    Numerically prove the No-Communication Theorem on |Phi+>.

    Applies local unitaries (I, X, Y, Z, H, Ry(0.73), Ry(2.11)) on Bob's qubit (q[1])
    and verifies max|rho_A(U_B) - rho_A(I)| < 1e-12.
    """
    base = [1.0 + 0j, 0j, 0j, 0j]
    base = apply_single_qubit_gate(base, 2, 0, GATE_H)
    base = apply_cnot(base, 2, 0, 1)
    rho_baseline = reduced_density_matrix_qubit0(base)

    remote_operations: Dict[str, Matrix2x2] = {
        "X_B": GATE_X,
        "Y_B": GATE_Y,
        "Z_B": GATE_Z,
        "H_B": GATE_H,
        "Ry(0.73)_B": gate_ry(0.73),
        "Ry(2.11)_B": gate_ry(2.11),
    }

    max_delta = 0.0
    checks: List[Dict[str, object]] = []
    for op_name, gate in remote_operations.items():
        transformed = apply_single_qubit_gate(base, 2, 1, gate)
        rho_after = reduced_density_matrix_qubit0(transformed)
        delta = max(
            abs(rho_after[r][c] - rho_baseline[r][c])
            for r in range(2)
            for c in range(2)
        )
        max_delta = max(max_delta, delta)
        checks.append(
            {
                "remote_unitary": op_name,
                "max_density_matrix_delta": round(delta, 15),
                "alice_p0": round(rho_after[0][0].real, 8),
                "alice_p1": round(rho_after[1][1].real, 8),
                "invariant": delta < 1e-12,
            }
        )

    return {
        "theorem": "No-Communication Theorem (Eberhard 1978; Ghirardi et al. 1980)",
        "entangled_state": "|Phi+> = (|00> + |11>) / sqrt(2)",
        "max_delta_across_all_remote_unitaries": max_delta,
        "no_signaling_verified": max_delta < 1e-12,
        "checks": checks,
    }
