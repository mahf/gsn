/**
 * Convert package name to library name
 * @examples `@gsnjs/core` -> `GSNCore`
 * @param {*} name package name
 * @returns {string} library name
 */
exports.convertLibNameFromPackageName = function convertLibNameFromPackageName(name) {
    return name
        .replace(/^@gsnjs(?:-[^/]+)?\//, 'GSN-')
        .split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join('');
};
