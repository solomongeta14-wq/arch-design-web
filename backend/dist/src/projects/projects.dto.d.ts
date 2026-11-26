export declare class CreateProjectRequestDto {
    title: string;
    buildingType: string;
    siteLocation: string;
    grossAreaSqm: number;
    disciplines: string[];
    budgetUsd: number;
    targetDate: string;
    description: string;
}
export declare class AssignTeamDto {
    userId: string;
    roleLabel: string;
    discipline: string;
    allocationPercent: number;
}
export declare class CreateTaskDto {
    title: string;
    description?: string;
    assigneeId: string;
    priority: string;
    dueDate: string;
}
export declare class CreateMilestoneDto {
    title: string;
    ownerId: string;
    plannedStart: string;
    plannedEnd: string;
}
