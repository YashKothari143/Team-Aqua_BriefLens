from typing import List
from pydantic import BaseModel, Field


class FinalProjectBrief(BaseModel):
    project_title: str = Field(description="Name or title of the project.")
    project_overview: str = Field(description="High-level summary of what the client wants.")
    confirmed_requirements: List[str] = Field(default_factory=list, description="Fully verified requirements.")
    unclear_or_pending_requirements: List[str] = Field(default_factory=list, description="Items still marked 'To be confirmed'.")
    deliverables_checklist: List[str] = Field(default_factory=list, description="Concrete list of items that must be built.")
    potential_risks: List[str] = Field(default_factory=list, description="Scope risks or dependencies.")
    unresolved_questions: List[str] = Field(default_factory=list, description="Questions pending client response.")