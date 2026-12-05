
import * as vscode from 'vscode';

export interface TrustPassport {
    id: string;
    fileName: string;
    functionName: string;
    code: string;
    origin: 'AI-generated' | 'Human-written' | 'Unknown';
    prompt: string;
    createdAt: string;
    verificationStatus: 'Not verified' | 'Verified' | 'Needs review';
}

export async function createTrustPassport(
    fileName: string,
    functionName: string,
    code: string
): Promise<TrustPassport | undefined> {

    const selectedOrigin = await vscode.window.showQuickPick(
        ['AI-generated', 'Human-written', 'Unknown'],
        {
            placeHolder: 'Who originally created this code?'
        }
    );

    if (!selectedOrigin) {
        return undefined;
    }

    const origin = selectedOrigin as TrustPassport['origin'];

    const prompt = await vscode.window.showInputBox({
        prompt: 'Enter the AI prompt used to generate this code (if applicable)',
        placeHolder: 'Example: Write a Python function to sort a list'
    });

    const passport: TrustPassport = {
        id: Date.now().toString(),
        fileName,
        functionName,
        code,
        origin,
        prompt: prompt || 'Not provided',
        createdAt: new Date().toISOString(),
        verificationStatus: 'Not verified'
    };

    return passport;
}
export async function saveTrustPassport(
    context: vscode.ExtensionContext,
    passport: TrustPassport
): Promise<void> {

    const filePath = vscode.Uri.joinPath(
        context.globalStorageUri,
        'trust-passports.json'
    );

    await vscode.workspace.fs.createDirectory(
        context.globalStorageUri
    );

    let passports: TrustPassport[] = [];

    try {
        const existingData = await vscode.workspace.fs.readFile(filePath);
        passports = JSON.parse(Buffer.from(existingData).toString('utf8'));
    } catch {
        passports = [];
    }

    passports.push(passport);

    await vscode.workspace.fs.writeFile(
        filePath,
        Buffer.from(JSON.stringify(passports, null, 2), 'utf8')
    );
}
export async function updateVerificationStatus(
    context: vscode.ExtensionContext,
    passportId: string,
    newStatus: TrustPassport['verificationStatus']
): Promise<void> {

    const filePath = vscode.Uri.joinPath(
        context.globalStorageUri,
        'trust-passports.json'
    );

    const data = await vscode.workspace.fs.readFile(filePath);

    const passports: TrustPassport[] = JSON.parse(
        Buffer.from(data).toString('utf8')
    );

    const passport = passports.find(
        item => item.id === passportId
    );

    if (!passport) {
        vscode.window.showWarningMessage('Trust Passport not found.');
        return;
    }

    passport.verificationStatus = newStatus;

    await vscode.workspace.fs.writeFile(
        filePath,
        Buffer.from(JSON.stringify(passports, null, 2), 'utf8')
    );
    await saveReplayEvent(
        context,
        passportId,
        'Verification Updated',
        `Verification status changed to ${newStatus}`
);

    vscode.window.showInformationMessage(
        `Verification status updated to: ${newStatus}`
    );
}
export interface ReplayEvent {
    id: string;
    passportId: string;
    eventType: string;
    description: string;
    timestamp: string;
}
export async function saveReplayEvent(
    context: vscode.ExtensionContext,
    passportId: string,
    eventType: string,
    description: string
): Promise<void> {

    const filePath = vscode.Uri.joinPath(
        context.globalStorageUri,
        'replay-events.json'
    );

    await vscode.workspace.fs.createDirectory(
        context.globalStorageUri
    );

    let events: ReplayEvent[] = [];

    try {
        const data = await vscode.workspace.fs.readFile(filePath);
        events = JSON.parse(Buffer.from(data).toString('utf8'));
    } catch {
        events = [];
    }

    const newEvent: ReplayEvent = {
        id: Date.now().toString(),
        passportId,
        eventType,
        description,
        timestamp: new Date().toISOString()
    };

    events.push(newEvent);

    await vscode.workspace.fs.writeFile(
        filePath,
        Buffer.from(JSON.stringify(events, null, 2), 'utf8')
    );
}
