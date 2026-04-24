export declare class RoleEntity {
    id: string;
    name: string;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
    constructor(partial: Record<string, unknown>);
}
