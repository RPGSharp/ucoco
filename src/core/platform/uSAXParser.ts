export let SAXParser: any
export let PlistParser: any
/** Shared SAX parser instance. */
export let saxParser: any
export let plistParser: any
import { Class } from './uClass.js'
import { warn } from '../../components/uDebugger.js'
/**
 * A SAX Parser
 * Extends: Class.
 */
SAXParser = Class.extend({
    _parser: null,
    _isSupportDOMParser: null,

    /**
     * Constructor of SAXParser
     */
    ctor: function () {
        if (window.DOMParser) {
            this._isSupportDOMParser = true;
            this._parser = new DOMParser();
        } else {
            this._isSupportDOMParser = false;
        }
    },

    /**
     * @param value - xmlTxt (Type: String)
     * @returns (Type: Document)
     */
    parse : function(xmlTxt: any){
        return this._parseXML(xmlTxt);
    },

    _parseXML: function (textxml: any) {
        // get a reference to the requested corresponding xml file
        var xmlDoc: any;
        if (this._isSupportDOMParser) {
            xmlDoc = this._parser.parseFromString(textxml, "text/xml");
        } else {
            // Internet Explorer (untested!)
            xmlDoc = new ActiveXObject("Microsoft.XMLDOM");
            xmlDoc.async = "false";
            xmlDoc.loadXML(textxml);
        }
        return xmlDoc;
    }

});

/**
 *
 * plistParser is a singleton object for parsing plist files
 * Extends: SAXParser.
 */
PlistParser = SAXParser.extend({

    /**
     * parse a xml string as plist object.
     * @param value - xmlTxt - plist xml contents (Type: String)
     * @returns plist object
     */
    parse : function (xmlTxt: any) {
        var xmlDoc = this._parseXML(xmlTxt);
        var plist = xmlDoc.documentElement;
        if (plist.tagName !== 'plist') {
            warn("Not a plist file!");
            return {};
        }

        // Get first real node
        var node: any = null;
        for (var i = 0, len = plist.childNodes.length; i < len; i++) {
            node = plist.childNodes[i];
            if (node.nodeType === 1)
                break;
        }
        xmlDoc = null;
        return this._parseNode(node);
    },

    _parseNode: function (node: any) {
        var data: any = null, tagName = node.tagName;
        if(tagName === "dict"){
            data = this._parseDict(node);
        }else if(tagName === "array"){
            data = this._parseArray(node);
        }else if(tagName === "string"){
            if (node.childNodes.length === 1)
                data = node.firstChild.nodeValue;
            else {
                //handle Firefox's 4KB nodeValue limit
                data = "";
                for (var i = 0; i < node.childNodes.length; i++)
                    data += node.childNodes[i].nodeValue;
            }
        }else if(tagName === "false"){
            data = false;
        }else if(tagName === "true"){
            data = true;
        }else if(tagName === "real"){
            data = parseFloat(node.firstChild.nodeValue);
        }else if(tagName === "integer"){
            data = parseInt(node.firstChild.nodeValue, 10);
        }
        return data;
    },

    _parseArray: function (node: any) {
        var data: any = [];
        for (var i = 0, len = node.childNodes.length; i < len; i++) {
            var child = node.childNodes[i];
            if (child.nodeType !== 1)
                continue;
            data.push(this._parseNode(child));
        }
        return data;
    },

    _parseDict: function (node: any) {
        var data: any = {};
        var key: any = null;
        for (var i = 0, len = node.childNodes.length; i < len; i++) {
            var child = node.childNodes[i];
            if (child.nodeType !== 1)
                continue;

            // Grab the key, next noe should be the value
            if (child.tagName === 'key')
                key = child.firstChild.nodeValue;
            else
                data[key] = this._parseNode(child);                 // Parse the value node
        }
        return data;
    }
});

saxParser = new SAXParser();
/**
 * A Plist Parser
 * Type: PlistParser.
 */
plistParser = new PlistParser();
