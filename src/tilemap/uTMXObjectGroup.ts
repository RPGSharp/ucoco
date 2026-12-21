export let TMXObjectGroup: any
import { Class } from '../core/platform/uClass.js'
import { p } from '../core/cocoa/uGeometry.js'
/**
 * TMXObjectGroup represents the TMX object group.
 * @class * @extends Class
 *
 * @property properties - - Properties from the group. They can be added using tilemap editors
 * @property groupName - - Name of the group
 */
TMXObjectGroup = Class.extend(/** @lends TMXObjectGroup# */{
	properties: null,
    groupName: "",

    _positionOffset: null,
    _objects: null,

    /**
     * <p>The TMXObjectGroup's constructor. <br/>
     * This function will automatically be invoked when you create a node using new construction: "var node = new TMXObjectGroup()".<br/>
     * Override it to extend its behavior, remember to call "this._super()" in the extended "ctor" function.</p>
     */
    ctor:function () {
        this.groupName = "";
        this._positionOffset = p(0,0);
        this.properties = [];
        this._objects = [];
    },

    /**
     * Offset position of child objects
     * @returns {Point}
     */
    getPositionOffset:function () {
        return p(this._positionOffset);
    },

    /**
     * Offset position of child objects
     * @param offset - */
    setPositionOffset:function (offset: any) {
        this._positionOffset.x = offset.x;
        this._positionOffset.y = offset.y;
    },

    /**
     * List of properties stored in a dictionary
     * @returns {Array}
     */
    getProperties:function () {
        return this.properties;
    },

    /**
     * List of properties stored in a dictionary
     * @param Var - */
    setProperties:function (Var: any) {
        this.properties.push(Var);
    },

    /**
     * Gets the Group name.
     * @returns {String}
     */
    getGroupName:function () {
        return this.groupName.toString();
    },

    /**
     * Set the Group name
     * @param groupName - */
    setGroupName:function (groupName: any) {
        this.groupName = groupName;
    },

    /**
     * Return the value for the specific property name
     * @param propertyName - * @returns {object}
     */
    propertyNamed:function (propertyName: any) {
        return this.properties[propertyName];
    },

    /**
     * <p>Return the dictionary for the specific object name. <br />
     * It will return the 1st object found on the array for the given name.</p>
     * @deprecated since v3.4 please use .getObject
     * @param objectName - * @returns {object|Null}
     */
    objectNamed:function (objectName: any) {
        return this.getObject(objectName);
    },

    /**
     * <p>Return the dictionary for the specific object name. <br />
     * It will return the 1st object found on the array for the given name.</p>
     * @param objectName - * @returns {object|Null}
     */
    getObject: function(objectName: any){
        if (this._objects && this._objects.length > 0) {
            var locObjects = this._objects;
            for (var i = 0, len = locObjects.length; i < len; i++) {
                var name = locObjects[i]["name"];
                if (name && name === objectName)
                    return locObjects[i];
            }
        }
        // object not found
        return null;
    },

    /**
     * Gets the objects.
     * @returns {Array}
     */
    getObjects:function () {
        return this._objects;
    },

    /**
     * Set the objects.
     * @param objects - */
    setObjects:function (objects: any) {
        this._objects.push(objects);
    }
});
