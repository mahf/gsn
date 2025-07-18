
import type { Plugin } from 'vite';
import process from 'node:process';
import JavaScriptObfuscator from 'javascript-obfuscator';

/**
 * Convert the package name to the library name.
 *
 * @param name
 * @returns Library name
 * @example
 * convertLibNameFromPackageName('@gsnjs-pro/sheets-print') // UniverProSheetsPrint
 * convertLibNameFromPackageName('@gsnjs/sheets-ui') // UniverSheetsUi
 * convertLibNameFromPackageName(''@gsnjs/watermark/facade') // UniverWatermarkFacade
 */
export function convertLibNameFromPackageName(name: string) {
    return name
        .replace(/^@(univerjs(?:-pro)?)\//, (_, matchedPrefix) => {
            return matchedPrefix === 'univerjs-pro' ? 'univer-pro-' : 'univer-';
        })
        .replace('/facade', '-facade')
        .split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join('');
};

/**
 * A plugin that obfuscates the @gsnjs-pro/* packages.
 */
export function obfuscator(): Plugin {
    return {
        name: 'obfuscator',
        enforce: 'post',
        async generateBundle(_options, bundle) {
            if (process.env.NODE_ENV === 'development') {
                return;
            }

            for (const file in bundle) {
                if (bundle[file].type === 'chunk' && /\.js$/.test(file)) {
                    const code = bundle[file].code;
                    const obfuscationResult = JavaScriptObfuscator.obfuscate(code);
                    bundle[file].code = obfuscationResult.getObfuscatedCode();
                }
            }
        },
    };
};
