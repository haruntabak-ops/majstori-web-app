// Ulaskom u sekciju Odjava uklanjamo JWT token.
const OdjavaController = {
    init: function () {
        Auth.logout();
    }
};
