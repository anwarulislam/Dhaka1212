// Vite rebases URLs in HTML and CSS. Runtime loaders need the same base.
export const assetUrl=path=>(import.meta.env?.BASE_URL??'/')+path
