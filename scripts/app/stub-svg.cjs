const fs = require('fs');

require.extensions['.svg'] = function (module, filename) {
    module.exports = {
        __esModule: true,
        default: fs.readFileSync(filename, 'utf-8'),
    };
};
