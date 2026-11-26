import { AuthenticatedUser } from "../common/decorators/auth.decorators";
import { PrismaService } from "../prisma/prisma.service";
export declare class SendMessageDto {
    content: string;
    attachmentName?: string;
}
export declare class NotificationsController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    listMyNotifications(user: AuthenticatedUser): any;
    markRead(user: AuthenticatedUser, id: string): any;
    listProjectMessages(projectId: string): any;
    sendProjectMessage(user: AuthenticatedUser, projectId: string, dto: SendMessageDto): any;
}
