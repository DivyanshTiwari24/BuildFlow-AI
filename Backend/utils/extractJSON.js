const extract = async (raw) => {
    if (!raw) return null;

    let cleaned = raw
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

    const firstbraI = cleaned.indexOf("{");
    const lastbraI = cleaned.lastIndexOf("}");

    if (firstbraI === -1 || lastbraI <= firstbraI) return null;

    cleaned = cleaned.slice(firstbraI, lastbraI + 1);
    try {
        return JSON.parse(cleaned);
    } catch (err) {
        console.error("JSON parse error:", err.message);
        return null;
    }
};
export default extract