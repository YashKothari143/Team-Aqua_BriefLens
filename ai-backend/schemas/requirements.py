from pydantic import BaseModel, Field
from typing import Optional, Literal


class RequirementItem(BaseModel):
    category: Literal[
        "functional",
        "non_functional",
        "deliverable",
        "deadline",
        "budget",
        "platform",
        "constraint",
        "target_audience",
        "content",
        "integration",
        "other"
    ]

    description: str = Field(
        description="The requirement extracted from the client's description."
    )

    evidence: str = Field(
        description="Exact sentence or phrase from the original client description."
    )


class RequirementExtraction(BaseModel):
    project_name: Optional[str] = None

    project_type: Optional[str] = None

    requirements: list[RequirementItem] = Field(
        default_factory=list
    )