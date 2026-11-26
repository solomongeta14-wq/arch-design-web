import { AuthenticatedUser } from "../common/decorators/auth.decorators";
import { CreateDrawingVersionDto } from "./drawings.dto";
import { DrawingsService } from "./drawings.service";
export declare class DrawingsController {
    private readonly drawingsService;
    constructor(drawingsService: DrawingsService);
    uploadVersion(user: AuthenticatedUser, dto: CreateDrawingVersionDto): Promise<any>;
    listVersions(user: AuthenticatedUser, drawingId: string): Promise<any>;
}
