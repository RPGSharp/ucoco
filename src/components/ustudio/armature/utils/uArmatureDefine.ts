import { uStudio } from '../../CocoStudio.js'
/**
 * @ignore
 */
uStudio.VERSION_COMBINED = 0.30;
uStudio.VERSION_CHANGE_ROTATION_RANGE = 1.0;
uStudio.VERSION_COLOR_READING = 1.1;
uStudio.MAX_VERTEXZ_VALUE = 5000000.0;
uStudio.ARMATURE_MAX_CHILD = 50.0;
uStudio.ARMATURE_MAX_ZORDER = 100;
uStudio.ARMATURE_MAX_COUNT = ((uStudio.MAX_VERTEXZ_VALUE) / (uStudio.ARMATURE_MAX_CHILD) / uStudio.ARMATURE_MAX_ZORDER);
uStudio.AUTO_ADD_SPRITE_FRAME_NAME_PREFIX = false;
uStudio.ENABLE_PHYSICS_CHIPMUNK_DETECT = false;
uStudio.ENABLE_PHYSICS_SAVE_CALCULATED_VERTEX = false;

/**
 * Returns the version of Armature.
 * @returns {string}
 */
uStudio.armatureVersion = function(){
    return "v1.1.0.0";
};
