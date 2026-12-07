const extract = async (raw) => {
    if(!raw) return

    let cleaned = raw.replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

        const firstbraI = cleaned.indexOf('{');
        const lastbraI= cleaned.lastIndexOf('}')

        if(firstbraI ===-1 || lastbraI ===-1) return null
        
        cleaned = cleaned.slice(firstbraI,lastbraI+1)
        return JSON.parse(cleaned)
}
export default extract