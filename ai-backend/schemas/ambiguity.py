from typing import List, Optional
from pydantic import BaseModel, Field


class AmbiguityItem(BaseModel):
    requirement_description: str = Field(
        description="The vague, unclear, or missing requirement."
    )
    issue_type: str = Field(
        description="Type of issue: 'unclear', 'missing', 'contradictory', or 'scope_risk'."
    )
    explanation: str = Field(
        description="Why this is an issue or what detail is missing."
    )


class GapAnalysisResult(BaseModel):
    confirmed_requirements: List[str] = Field(
        default_factory=list,
        description="Requirements that are fully specified and clear."
    )
    unclear_requirements: List[AmbiguityItem] = Field(
        default_factory=list,
        description="Requirements that are vague or ambiguous."
    )
    missing_requirements: List[AmbiguityItem] = Field(
        default_factory=list,
        description="Critical missing project information."
    )
    potential_risks: List[str] = Field(
        default_factory=list,
        description="Risks like scope expansion or unstated dependencies."
    )