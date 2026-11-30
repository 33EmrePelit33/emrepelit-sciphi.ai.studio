"""
Computational Consciousness Indicator Rubric (Butlin et al., 2023/2025).

Implements an auditable, deterministic rubric over the 14 indicator properties
derived from six neuroscientific theories of consciousness:
  1. Recurrent Processing Theory (RPT)
  2. Global Workspace Theory (GWT)
  3. Higher-Order Theories (HOT)
  4. Attention Schema Theory (AST)
  5. Predictive Processing (PP)
  6. Agency & Embodiment (AE)

Epistemic Disclaimer:
  Satisfying functional/computational indicator properties does NOT establish
  phenomenal consciousness (qualia) or moral patienthood. This rubric measures
  architectural alignment strictly for research reproducibility.
"""

from __future__ import annotations

from dataclasses import asdict, dataclass, field
from typing import Dict, List, Literal

TheoryCode = Literal["RPT", "GWT", "HOT", "AST", "PP", "AE"]


@dataclass(frozen=True)
class IndicatorDefinition:
    code: str
    theory: TheoryCode
    title: str
    description: str
    primary_reference: str


BUTLIN_INDICATORS: tuple[IndicatorDefinition, ...] = (
    IndicatorDefinition(
        code="RPT-1",
        theory="RPT",
        title="Algorithmic Recurrence",
        description="Input modules use iterative recurrent state updates over temporal steps rather than single-pass feed-forward transforms.",
        primary_reference="Lamme, V. A. F. (2006). Trends in Cognitive Sciences, 10(11), 494-501.",
    ),
    IndicatorDefinition(
        code="RPT-2",
        theory="RPT",
        title="Integrated Perceptual Representation",
        description="Recurrent modules generate structured, spatially/semantically bound representations.",
        primary_reference="Lamme, V. A. F. (2010). Cognitive Neuroscience, 1(3), 204-221.",
    ),
    IndicatorDefinition(
        code="GWT-1",
        theory="GWT",
        title="Parallel Specialized Modules",
        description="Multiple specialized subsystems operate concurrently over distinct modalities or tasks.",
        primary_reference="Baars, B. J. (1988). A Cognitive Theory of Consciousness. Cambridge Univ. Press.",
    ),
    IndicatorDefinition(
        code="GWT-2",
        theory="GWT",
        title="Limited-Capacity Global Workspace",
        description="A capacity-limited bottleneck selects high-salience representations for system-wide integration.",
        primary_reference="Dehaene, S., & Changeux, J. P. (2011). Neuron, 70(2), 200-227.",
    ),
    IndicatorDefinition(
        code="GWT-3",
        theory="GWT",
        title="Global Broadcast",
        description="Workspace state is broadcast back to specialized modules, updating downstream policies and memory.",
        primary_reference="Mashour, G. A., Roelfsema, P., Changeux, J. P., & Dehaene, S. (2020). Neuron, 105(5), 776-798.",
    ),
    IndicatorDefinition(
        code="GWT-4",
        theory="GWT",
        title="State-Dependent Attention",
        description="Attention routing into the workspace depends dynamically on internal goals and current state.",
        primary_reference="Dehaene, S., Lau, H., & Kouider, S. (2017). Science, 358(6362), 486-492.",
    ),
    IndicatorDefinition(
        code="HOT-1",
        theory="HOT",
        title="Generative Perceptual Models",
        description="Subsystems maintain generative models capable of top-down perceptual prediction.",
        primary_reference="Lau, H., & Rosenthal, D. (2011). Trends in Cognitive Sciences, 15(8), 365-373.",
    ),
    IndicatorDefinition(
        code="HOT-2",
        theory="HOT",
        title="Metacognitive Monitoring",
        description="A higher-order monitor distinguishes reliable perceptual/retrieval representations from noise or hallucination.",
        primary_reference="Fleming, S. M. (2020). Neuroscience of Consciousness, 2020(1), niz020.",
    ),
    IndicatorDefinition(
        code="HOT-3",
        theory="HOT",
        title="Belief-Forming & Action-Guiding Agency",
        description="Monitored representations directly update an explicit belief store and constrain action selection.",
        primary_reference="Brown, R., Lau, H., & LeDoux, J. E. (2019). Trends in Cognitive Sciences, 23(9), 754-768.",
    ),
    IndicatorDefinition(
        code="HOT-4",
        theory="HOT",
        title="Sparse Low-Bandwidth Quality Space",
        description="Representations occupy a structured low-dimensional similarity space enabling calibrated confidence reporting.",
        primary_reference="Lau, H. (2022). In Consciousness We Trust. Oxford University Press.",
    ),
    IndicatorDefinition(
        code="AST-1",
        theory="AST",
        title="Predictive Model of Attention",
        description="System maintains an explicit internal predictive model of its own attentional focus and control.",
        primary_reference="Graziano, M. S. A. (2019). Rethinking Consciousness. W. W. Norton.",
    ),
    IndicatorDefinition(
        code="PP-1",
        theory="PP",
        title="Hierarchical Prediction-Error Minimization",
        description="Multi-level generative models minimize prediction error bidirectionally across inference cycles.",
        primary_reference="Friston, K. (2010). Nature Reviews Neuroscience, 11(2), 127-138.",
    ),
    IndicatorDefinition(
        code="AE-1",
        theory="AE",
        title="Goal-Directed Flexible Agency",
        description="Agent learns from feedback and balances competing objectives flexibly across novel tasks.",
        primary_reference="Butlin, P., et al. (2023/2025). Consciousness in Artificial Intelligence. arXiv:2308.08708.",
    ),
    IndicatorDefinition(
        code="AE-2",
        theory="AE",
        title="Sensorimotor Embodiment Loop",
        description="Closed-loop interaction with an environment models sensory consequences of self-generated actions.",
        primary_reference="Clark, A. (2016). Surfing Uncertainty. Oxford University Press.",
    ),
)


@dataclass
class ArchitectureEvidence:
    indicator_code: str
    score: float  # Strictly clamped to [0.0, 1.0]: 0.0=absent, 0.5=partial, 1.0=implemented
    evidence_note: str
    code_reference: str = ""

    def __post_init__(self) -> None:
        if not 0.0 <= self.score <= 1.0:
            raise ValueError(f"Indicator score must be in [0.0, 1.0], got {self.score}")


@dataclass
class IndicatorAuditReport:
    system_name: str
    total_indicators: int
    implemented_full: int
    implemented_partial: int
    absent: int
    overall_alignment_ratio: float
    theory_breakdown: Dict[str, float]
    epistemic_disclaimer: str
    details: List[Dict[str, object]] = field(default_factory=list)

    def to_dict(self) -> Dict[str, object]:
        return asdict(self)


def evaluate_architecture(
    system_name: str,
    evidence_items: List[ArchitectureEvidence],
) -> IndicatorAuditReport:
    """Evaluate a candidate software architecture against all 14 Butlin et al. indicators."""
    valid_codes = {ind.code for ind in BUTLIN_INDICATORS}
    evidence_map: Dict[str, ArchitectureEvidence] = {}
    for item in evidence_items:
        if item.indicator_code not in valid_codes:
            raise ValueError(f"Unknown indicator code: {item.indicator_code}")
        evidence_map[item.indicator_code] = item

    theory_totals: Dict[str, List[float]] = {}
    details: List[Dict[str, object]] = []
    full_count = 0
    partial_count = 0
    absent_count = 0
    score_sum = 0.0

    for ind in BUTLIN_INDICATORS:
        ev = evidence_map.get(ind.code)
        score = ev.score if ev else 0.0
        score_sum += score
        if score >= 0.85:
            full_count += 1
        elif score > 0.0:
            partial_count += 1
        else:
            absent_count += 1

        theory_totals.setdefault(ind.theory, []).append(score)
        details.append(
            {
                "code": ind.code,
                "theory": ind.theory,
                "title": ind.title,
                "score": round(score, 4),
                "evidence_note": ev.evidence_note if ev else "Not implemented in current prototype.",
                "code_reference": ev.code_reference if ev else "",
                "primary_reference": ind.primary_reference,
            }
        )

    theory_breakdown = {
        theory: round(sum(scores) / len(scores), 4)
        for theory, scores in sorted(theory_totals.items())
    }

    return IndicatorAuditReport(
        system_name=system_name,
        total_indicators=len(BUTLIN_INDICATORS),
        implemented_full=full_count,
        implemented_partial=partial_count,
        absent=absent_count,
        overall_alignment_ratio=round(score_sum / len(BUTLIN_INDICATORS), 4),
        theory_breakdown=theory_breakdown,
        epistemic_disclaimer=(
            "Architectural indicator alignment measures functional design parallels with "
            "neuroscientific theories (Butlin et al., 2023/2025). It does NOT constitute "
            "evidence of phenomenal consciousness, subjective experience, or sentience."
        ),
        details=details,
    )
