import {boardPictures as drawPictures, type ProjectFile} from "../editor";

export {boardDetails, type BoardDetails, type BoardPicture, type PictureKind, DETAILS_VERSION} from "../editor";
export const boardPictures = (file: ProjectFile) => drawPictures(file, icon => COMPONENT_ICONS[icon]);
