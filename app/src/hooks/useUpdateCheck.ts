import { useCallback, useState } from 'react';
import type { UpdateInstallPhase } from '../services/updateReliability';

interface UpdateState {
    checking: boolean;
    available: boolean;
    downloading: boolean;
    progress: number;
    error: string | null;
    version: string | null;
    phase: UpdateInstallPhase | null;
    managedByPackageManager: boolean;
}

interface UpdateCheckResult {
    version: string | null;
    error: string | null;
}

interface UpdateInstallResult {
    error: string | null;
}

const DISABLED_STATE: UpdateState = {
    checking: false,
    available: false,
    downloading: false,
    progress: 0,
    error: null,
    version: null,
    phase: null,
    managedByPackageManager: false,
};

/** Local builds never fetch or install remote releases. */
export function useUpdateCheck() {
    const [state] = useState<UpdateState>(DISABLED_STATE);

    const checkForUpdates = useCallback((): Promise<UpdateCheckResult> => {
        return Promise.resolve({ version: null, error: null });
    }, []);

    const downloadAndInstall = useCallback((): Promise<UpdateInstallResult> => {
        return Promise.resolve({ error: null });
    }, []);

    const dismissUpdate = useCallback(() => {}, []);

    return {
        ...state,
        checkForUpdates,
        downloadAndInstall,
        dismissUpdate,
    };
}
