const sanitize = (
    str = ""
) => {

    return str
        .replace(/<[^>]*>/g, "")
        .trim()
        .slice(0, 500);
};

module.exports = sanitize;