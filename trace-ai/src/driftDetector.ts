
import { TrustPassport } from './trustPassport';

export interface DriftResult {
    hasDrift: boolean;
    message: string;
}

export function detectCodeDrift(
    passport: TrustPassport,
    currentCode: string
): DriftResult {

    const originalCode = passport.code.trim();
    const updatedCode = currentCode.trim();

    if (originalCode === updatedCode) {
        return {
            hasDrift: false,
            message: 'No code changes detected. The code is unchanged.'
        };
    }

    return {
        hasDrift: true,
        message: 'Code drift detected! The code has changed since the Trust Passport was created.'
    };
}
