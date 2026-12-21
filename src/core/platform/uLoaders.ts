import { onLoaderReady } from '../../RuntimeState.js'
export let _txtLoader: any
export let _jsonLoader: any
export let _jsLoader: any
export let _imgLoader: any
export let _serverImgLoader: any
export let _plistLoader: any
export let _fontLoader: any
export let _binaryLoader: any
export let _csbLoader: any
import { textureCache } from '../textures/uTextureCache.js'
import { plistParser } from './uSAXParser.js'
import { path } from '../../components/uBoot.js'
import { isString } from '../../components/uBoot.js'
import { loader } from '../../components/uBoot.js'
_txtLoader = {
    load: function (realUrl: any, url: any, res: any, cb: any) {
        loader.loadTxt(realUrl, cb);
    }
};
onLoaderReady(function (loader: any) {
loader.register(["txt", "xml", "vsh", "fsh", "atlas"], _txtLoader);
})

_jsonLoader = {
    load: function (realUrl: any, url: any, res: any, cb: any) {
        loader.loadJson(realUrl, cb);
    }
};
onLoaderReady(function (loader: any) {
loader.register(["json", "ExportJson"], _jsonLoader);
})

_jsLoader = {
    load: function (realUrl: any, url: any, res: any, cb: any) {
        loader.loadJs(realUrl, cb);
    }
};
onLoaderReady(function (loader: any) {
loader.register(["js"], _jsLoader);
})

_imgLoader = {
    load: function (realUrl: any, url: any, res: any, cb: any) {
        var callback: any;
        if (loader.isLoading(realUrl)) {
            callback = function (err: any, img: any) {
                if (err)
                    return cb(err);
                var tex = textureCache.getTextureForKey(url) || textureCache.handleLoadedTexture(url, img);
                cb(null, tex);
            };
        }
        else {
            callback = function (err: any, img: any) {
                if (err)
                    return cb(err);
                var tex = textureCache.handleLoadedTexture(url, img);
                cb(null, tex);
            };
        }
        loader.loadImg(realUrl, callback);
    }
};
onLoaderReady(function (loader: any) {
loader.register(["png", "jpg", "bmp", "jpeg", "gif", "ico", "tiff", "webp"], _imgLoader);
})
_serverImgLoader = {
    load: function (realUrl: any, url: any, res: any, cb: any) {
        _imgLoader.load(res.src, url, res, cb);
    }
};
onLoaderReady(function (loader: any) {
loader.register(["serverImg"], _serverImgLoader);
})

_plistLoader = {
    load: function (realUrl: any, url: any, res: any, cb: any) {
        loader.loadTxt(realUrl, function (err: any, txt: any) {
            if (err)
                return cb(err);
            cb(null, plistParser.parse(txt));
        });
    }
};
onLoaderReady(function (loader: any) {
loader.register(["plist"], _plistLoader);
})

_fontLoader = {
    TYPE: {
        ".eot": "embedded-opentype",
        ".ttf": "truetype",
        ".ttc": "truetype",
        ".woff": "woff",
        ".svg": "svg"
    },
    _loadFont: function (name: any, srcs: any, type: any) {
        var doc = document, TYPE = this.TYPE, fontStyle = document.createElement("style");
        fontStyle.type = "text/css";
        doc.body.appendChild(fontStyle);

        var fontStr = "";
        if (isNaN(name - 0))
            fontStr += "@font-face { font-family:" + name + "; src:";
        else
            fontStr += "@font-face { font-family:'" + name + "'; src:";
        if (srcs instanceof Array) {
            for (var i = 0, li = srcs.length; i < li; i++) {
                var src = srcs[i];
                type = path.extname(src).toLowerCase();
                fontStr += "url('" + srcs[i] + "') format('" + TYPE[type] + "')";
                fontStr += (i === li - 1) ? ";" : ",";
            }
        } else {
            type = type.toLowerCase();
            fontStr += "url('" + srcs + "') format('" + TYPE[type] + "');";
        }
        fontStyle.textContent += fontStr + "}";

        //<div style="font-family: PressStart;">.</div>
        var preloadDiv = document.createElement("div");
        var _divStyle = preloadDiv.style;
        _divStyle.fontFamily = name;
        preloadDiv.innerHTML = ".";
        _divStyle.position = "absolute";
        _divStyle.left = "-100px";
        _divStyle.top = "-100px";
        doc.body.appendChild(preloadDiv);
    },
    load: function (realUrl: any, url: any, res: any, cb: any) {
        var self = this;
        var type = res.type, name = res.name, srcs = res.srcs;
        if (isString(res)) {
            type = path.extname(res);
            name = path.basename(res, type);
            self._loadFont(name, res, type);
        } else {
            self._loadFont(name, srcs);
        }
        if (document.fonts) {
            document.fonts.load("1em " + name).then(function () {
                cb(null, true);
            }, function (err: any) {
                cb(err);
            });
        } else {
            cb(null, true);
        }
    }
};
onLoaderReady(function (loader: any) {
loader.register(["font", "eot", "ttf", "woff", "svg", "ttc"], _fontLoader);
})

_binaryLoader = {
    load: function (realUrl: any, url: any, res: any, cb: any) {
        loader.loadBinary(realUrl, cb);
    }
};

_csbLoader = {
    load: function(realUrl: any, url: any, res: any, cb: any){
        loader.loadCsb(realUrl, cb);
    }
};
onLoaderReady(function (loader: any) {
loader.register(["csb"], _csbLoader);
})
