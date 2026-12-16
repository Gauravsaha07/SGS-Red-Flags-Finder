import rentConfig from "./rent.js";
import offerConfig from "./offer.js";
import noticeConfig from "./notice.js";

const DOCUMENT_TYPES = {
  rent: rentConfig,
  offer: offerConfig,
  notice: noticeConfig,
};

export function getDocumentConfig(type) {
  return DOCUMENT_TYPES[type] || null;
}

export const SUPPORTED_TYPES = Object.keys(DOCUMENT_TYPES);
export default DOCUMENT_TYPES;
