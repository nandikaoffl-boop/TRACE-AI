
import * as vscode from 'vscode';
import { createTrustPassport, saveTrustPassport,  updateVerificationStatus, saveReplayEvent, TrustPassport, ReplayEvent  } from './trustPassport';
import { detectCodeDrift } from './driftDetector';

export function activate(context: vscode.ExtensionContext) {

    console.log('TRACE-AI is now active!');

    // Welcome command
    const welcomeCommand = vscode.commands.registerCommand(
        'trace-ai.welcome',
        () => {
            vscode.window.showInformationMessage(
                'Welcome to TRACE-AI! Your AI Code Lifecycle Intelligence Platform is ready.'
            );
        }
    );

    // Capture Code command
    const captureCommand = vscode.commands.registerCommand(
        'trace-ai.captureCode',
        async () => {

            const editor = vscode.window.activeTextEditor;

            if (!editor) {
                vscode.window.showWarningMessage(
                    'Please open a code file first.'
                );
                return;
            }

            const selectedCode = editor.document.getText(editor.selection);

            if (!selectedCode.trim()) {
                vscode.window.showWarningMessage(
                    'Please select some code before capturing it.'
                );
                return;
            }

            const functionName = await vscode.window.showInputBox({
                prompt: 'Enter the function or code section name',
                placeHolder: 'Example: calculate_total'
            });

            if (!functionName) {
                return;
            }

            const passport = await createTrustPassport(
                editor.document.fileName.split(/[\\/]/).pop() || 'Unknown file',
                functionName,
                selectedCode
            );

            if (!passport) {
                return;
            }
			await saveTrustPassport(context, passport);
			await saveReplayEvent(
                context,
                passport.id,
                'Code Captured',
                `Captured ${passport.functionName} from ${passport.fileName}`
);


            vscode.window.showInformationMessage(
                `Trust Passport created! ID: ${passport.id}`
            );
        }
    );

    
    const viewPassportsCommand = vscode.commands.registerCommand(
    'trace-ai.viewPassports',
    async () => {

        const filePath = vscode.Uri.joinPath(
            context.globalStorageUri,
            'trust-passports.json'
        );

        let passports: TrustPassport[];

        try {
            const data = await vscode.workspace.fs.readFile(filePath);
            passports = JSON.parse(Buffer.from(data).toString('utf8'));
        } catch {
            vscode.window.showInformationMessage(
                'No Trust Passports found yet.'
            );
            return;
        }

        if (passports.length === 0) {
            vscode.window.showInformationMessage(
                'No Trust Passports found yet.'
            );
            return;
        }

        const selected = await vscode.window.showQuickPick(
            passports.map(passport => ({
                label: passport.functionName,
                description: passport.origin,
                detail: `ID: ${passport.id} | ${passport.fileName}`,
                passport
            })),
            {
                placeHolder: 'Select a Trust Passport to view'
            }
        );

        if (!selected) {
            return;
        }

        const passport = selected.passport;

        const content = `
TRACE-AI - TRUST PASSPORT

ID: ${passport.id}
Function: ${passport.functionName}
File: ${passport.fileName}
Origin: ${passport.origin}
Prompt: ${passport.prompt}
Created At: ${passport.createdAt}
Verification: ${passport.verificationStatus}

CAPTURED CODE:

${passport.code}
`;

        const document = await vscode.workspace.openTextDocument({
            content,
            language: 'plaintext'
        });

        await vscode.window.showTextDocument(document);
    }
);


const checkDriftCommand = vscode.commands.registerCommand(
    'trace-ai.checkCodeDrift',
    async () => {

        const editor = vscode.window.activeTextEditor;

        if (!editor) {
            vscode.window.showWarningMessage(
                'Please open a code file first.'
            );
            return;
        }

        const currentCode = editor.document.getText(editor.selection);

        if (!currentCode.trim()) {
            vscode.window.showWarningMessage(
                'Please select code to check for drift.'
            );
            return;
        }

        const fileName = editor.document.fileName.split(/[\\/]/).pop() || 'Unknown file';

        const filePath = vscode.Uri.joinPath(
            context.globalStorageUri,
            'trust-passports.json'
        );

        let passports: TrustPassport[];

        try {
            const data = await vscode.workspace.fs.readFile(filePath);
            passports = JSON.parse(Buffer.from(data).toString('utf8'));
        } catch {
            vscode.window.showWarningMessage(
                'No saved Trust Passports found.'
            );
            return;
        }

        const matchingPassports = passports.filter(
            passport => passport.fileName === fileName
        );

        if (matchingPassports.length === 0) {
            vscode.window.showWarningMessage(
                'No Trust Passport found for this file.'
            );
            return;
        }

        const selected = await vscode.window.showQuickPick(
            matchingPassports.map(passport => ({
                label: passport.functionName,
                description: passport.origin,
                passport
            })),
            {
                placeHolder: 'Select the Trust Passport to compare'
            }
        );

        if (!selected) {
            return;
        }

        const result = detectCodeDrift(
            selected.passport,
            currentCode
        );

        if (result.hasDrift) {
			await updateVerificationStatus(
                context,
                selected.passport.id,
                'Needs review'

    );
	        await saveReplayEvent(
                context,
                selected.passport.id,
                'Code Drift Detected',
                'Code changed since the Trust Passport was created.'
);


            vscode.window.showWarningMessage(result.message);
        } else {
            vscode.window.showInformationMessage(result.message);
        }
    }
);
const updateVerificationCommand = vscode.commands.registerCommand(
    'trace-ai.updateVerification',
    async () => {

        const filePath = vscode.Uri.joinPath(
            context.globalStorageUri,
            'trust-passports.json'
        );

        let passports: TrustPassport[];

        try {
            const data = await vscode.workspace.fs.readFile(filePath);
            passports = JSON.parse(Buffer.from(data).toString('utf8'));
        } catch {
            vscode.window.showWarningMessage('No Trust Passports found.');
            return;
        }

        const selectedPassport = await vscode.window.showQuickPick(
            passports.map(passport => ({
                label: passport.functionName,
                description: `${passport.fileName} | ${passport.verificationStatus}`,
                passport
            })),
            {
                placeHolder: 'Select a function to update its verification status'
            }
        );

        if (!selectedPassport) {
            return;
        }

        const newStatus = await vscode.window.showQuickPick(
            ['Not verified', 'Verified', 'Needs review'],
            {
                placeHolder: 'Choose the new verification status'
            }
        );

        if (!newStatus) {
            return;
        }

        await updateVerificationStatus(
            context,
            selectedPassport.passport.id,
            newStatus as TrustPassport['verificationStatus']
        );
    }
);
const replayCommand = vscode.commands.registerCommand(
    'trace-ai.replayHistory',
    async () => {

        const passportPath = vscode.Uri.joinPath(
            context.globalStorageUri,
            'trust-passports.json'
        );

        const eventsPath = vscode.Uri.joinPath(
            context.globalStorageUri,
            'replay-events.json'
        );

        let passports: TrustPassport[];
        let events: ReplayEvent[];

        try {
            const passportData = await vscode.workspace.fs.readFile(passportPath);
            passports = JSON.parse(Buffer.from(passportData).toString('utf8'));
        } catch {
            vscode.window.showWarningMessage('No Trust Passports found.');
            return;
        }

        try {
            const eventData = await vscode.workspace.fs.readFile(eventsPath);
            events = JSON.parse(Buffer.from(eventData).toString('utf8'));
        } catch {
            vscode.window.showWarningMessage('No Replay History found.');
            return;
        }

        const selected = await vscode.window.showQuickPick(
            passports.map(passport => ({
                label: passport.functionName,
                description: passport.fileName,
                passport
            })),
            {
                placeHolder: 'Select a function to replay its history'
            }
        );

        if (!selected) {
            return;
        }

        const history = events
            .filter(event => event.passportId === selected.passport.id)
            .sort((a, b) => a.timestamp.localeCompare(b.timestamp));

        if (history.length === 0) {
            vscode.window.showInformationMessage(
                'No replay events recorded for this function yet.'
            );
            return;
        }

        const historyText = history.map((event, index) => {
            return `${index + 1}. ${event.eventType}
Description: ${event.description}
Time: ${new Date(event.timestamp).toLocaleString()}
`;
        }).join('\n-----------------------------\n');

        const document = await vscode.workspace.openTextDocument({
            language: 'plaintext',
            content: `TRACE-AI — CODE REPLAY

Function: ${selected.passport.functionName}
File: ${selected.passport.fileName}
Origin: ${selected.passport.origin}

REPLAY HISTORY
=============================

${historyText}`
        });

        await vscode.window.showTextDocument(document);
    }
);
context.subscriptions.push(
    welcomeCommand,
    captureCommand,
    viewPassportsCommand,
    checkDriftCommand,
	updateVerificationCommand,
	replayCommand
);


}



export function deactivate() {}
