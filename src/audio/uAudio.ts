export let Audio: any
export let audioEngine: any
import { log } from '../components/uDebugger.js'
import { Class } from '../core/platform/uClass.js'
import { game } from '../components/uBoot.js'
import { path } from '../components/uBoot.js'
import { onLoaderReady, onSysReady } from '../RuntimeState.js'
/**
 * Audio support in the browser
 *
 * MULTI_CHANNEL        : Multiple audio while playing - If it doesn't, you can only play background music
 * WEB_AUDIO            : Support for WebAudio - Support W3C WebAudio standards, all of the audio can be played
 * AUTOPLAY             : Supports auto-play audio - if Don‘t support it, On a touch detecting background music canvas, and then replay
 * REPLAY_AFTER_TOUCH   : The first music will fail, must be replay after touchstart
 * USE_EMPTIED_EVENT    : Whether to use the emptied event to replace load callback
 * DELAY_CREATE_CTX     : delay created the context object - only webAudio
 * NEED_MANUAL_LOOP     : loop attribute failure, need to perform loop manually
 *
 * May be modifications for a few browser version
 */
onSysReady(function (sys: any) {

    var DEBUG = false;

    var version = sys.browserVersion;

    // check if browser supports Web Audio
    // check Web Audio's context
    var supportWebAudio = !!(window.AudioContext || window.webkitAudioContext || window.mozAudioContext);

    var support: any = {ONLY_ONE: false, WEB_AUDIO: supportWebAudio, DELAY_CREATE_CTX: false, ONE_SOURCE: false};

    if (sys.browserType === sys.BROWSER_TYPE_FIREFOX) {
        support.DELAY_CREATE_CTX = true;
        support.USE_LOADER_EVENT = 'canplay';
    }

    if (sys.os === sys.OS_IOS) {
        support.USE_LOADER_EVENT = 'loadedmetadata';
    }

    if (sys.os === sys.OS_ANDROID) {
        if (sys.browserType === sys.BROWSER_TYPE_UC) {
            support.ONE_SOURCE = true;
        }
    }

    (window as any).__audioSupport = support;

    if (DEBUG) {
        setTimeout(function () {
            log("browse type: " + sys.browserType);
            log("browse version: " + version);
            log("MULTI_CHANNEL: " + (window as any).__audioSupport.MULTI_CHANNEL);
            log("WEB_AUDIO: " + (window as any).__audioSupport.WEB_AUDIO);
            log("AUTOPLAY: " + (window as any).__audioSupport.AUTOPLAY);
        }, 0);
    }

})

/**
 * Encapsulate DOM and webAudio
 */
Audio = Class.extend({
    interruptPlay: false,
    src: null,
    _element: null,
    _AUDIO_TYPE: "AUDIO",

    ctor: function (url: any) {
        this.src = url;
    },

    setBuffer: function (buffer: any) {
        this._AUDIO_TYPE = "WEBAUDIO";
        this._element = new Audio.WebAudio(buffer);
    },

    setElement: function (element: any) {
        this._AUDIO_TYPE = "AUDIO";
        this._element = element;

        // Prevent partial browser from playing after the end does not reset the paused tag
        // Will cause the player to judge the status of the error
        element.addEventListener('ended', function () {
            if (!element.loop) {
                element.paused = true;
            }
        });
    },

    play: function (offset: any, loop: any) {
        if (!this._element) {
            this.interruptPlay = false;
            return;
        }
        this._element.loop = loop;
        this._element.play();
        if (this._AUDIO_TYPE === 'AUDIO' && this._element.paused) {
            this.stop();
            Audio.touchPlayList.push({ loop: loop, offset: offset, audio: this._element });
        }

        if (Audio.bindTouch === false) {
            Audio.bindTouch = true;
            // Listen to the touchstart body event and play the audio when necessary.
            game.canvas.addEventListener('touchstart', Audio.touchStart);
        }
    },

    getPlaying: function () {
        if (!this._element) return true;
        return !this._element.paused;
    },

    stop: function () {
        if (!this._element) {
            this.interruptPlay = true;
            return;
        }
        this._element.pause();
        try {
            this._element.currentTime = 0;
        } catch (err: any) {
        }
    },

    pause: function () {
        if (!this._element) {
            this.interruptPlay = true;
            return;
        }
        this._element.pause();
    },

    resume: function () {
        if (!this._element) {
            this.interruptPlay = false;
            return;
        }
        this._element.play();
    },

    setVolume: function (volume: any) {
        if (!this._element) return;
        this._element.volume = volume;
    },

    getVolume: function () {
        if (!this._element) return;
        return this._element.volume;
    },

    cloneNode: function () {
        var audio = new Audio(this.src);
        if (this._AUDIO_TYPE === "AUDIO") {
            var elem = document.createElement("audio");
            var sources = elem.getElementsByTagName('source');
            for (var i = 0; i < sources.length; i++) {
                elem.appendChild(sources[i]);
            }
            elem.src = this.src;
            audio.setElement(elem);
        } else {
            audio.setBuffer(this._element.buffer);
        }
        return audio;
    }
});

Audio.touchPlayList = [
    //{ offset: 0, audio: audio }
];

Audio.bindTouch = false;
Audio.touchStart = function () {
    var list = Audio.touchPlayList;
    var item: any = null;
    while (item = list.pop()) {
        item.audio.loop = !!item.loop;
        item.audio.play(item.offset);
    }
};

Audio.WebAudio = function (buffer: any) {
    this.buffer = buffer;
    this.context = Audio._context;

    var volume = this.context['createGain']();
    volume['gain'].value = 1;
    volume['connect'](this.context['destination']);
    this._volume = volume;

    this._loop = false;

    // The time stamp on the audio time axis when the recording begins to play.
    this._startTime = -1;
    // Record the currently playing Source
    this._currentSource = null;
    // Record the time has been played
    this.playedLength = 0;

    this._currextTimer = null;
};

Audio.WebAudio.prototype = {
    constructor: Audio.WebAudio,

    get paused() {
        // If the current audio is a loop, then paused is false
        if (this._currentSource && this._currentSource.loop)
            return false;

        // StartTime does not have value, as the default -1, it does not begin to play
        if (this._startTime === -1)
            return true;

        // currentTime - startTime > durationTime
        return this.context.currentTime - this._startTime > this.buffer.duration;
    },
    set paused(bool: any) {
    },

    get loop() {
        return this._loop;
    },
    set loop(bool: any) {
        this._loop = bool;
    },

    get volume() {
        return this._volume['gain'].value;
    },
    set volume(num: any) {
        this._volume['gain'].value = num;
    },

    get currentTime() {
        return this.playedLength;
    },
    set currentTime(num: any) {
        this.playedLength = num;
    },

    play: function (offset: any) {

        // If repeat play, you need to stop before an audio
        if (this._currentSource && !this.paused) {
            this._currentSource.stop(0);
            this.playedLength = 0;
        }

        var audio = this.context["createBufferSource"]();
        audio.buffer = this.buffer;
        audio["connect"](this._volume);
        audio.loop = this._loop;

        this._startTime = this.context.currentTime;
        offset = offset || this.playedLength;

        var duration = this.buffer.duration;
        if (!this._loop) {
            if (audio.start)
                audio.start(0, offset, duration - offset);
            else if (audio["notoGrainOn"])
                audio["noteGrainOn"](0, offset, duration - offset);
            else
                audio["noteOn"](0, offset, duration - offset);
        } else {
            if (audio.start)
                audio.start(0);
            else if (audio["notoGrainOn"])
                audio["noteGrainOn"](0);
            else
                audio["noteOn"](0);
        }

        this._currentSource = audio;

        // If the current audio context time stamp is 0
        // There may be a need to touch events before you can actually start playing audio
        // So here to add a timer to determine whether the real start playing audio, if not, then the incoming touchPlay queue
        if (this.context.currentTime === 0) {
            var self = this;
            clearTimeout(this._currextTimer);
            this._currextTimer = setTimeout(function () {
                if (self.context.currentTime === 0) {
                    Audio.touchPlayList.push({
                        offset: offset,
                        audio: self
                    });
                }
            }, 10);
        }
    },
    pause: function () {
        // Record the time the current has been played
        this.playedLength = this.context.currentTime - this._startTime;
        //If the duration of playedLendth exceeds the audio, you should take the remainder
        this.playedLength %= this.buffer.duration;
        var audio = this._currentSource;
        this._currentSource = null;
        this._startTime = -1;
        if (audio)
            audio.stop(0);
    }
};

onSysReady(function () {
(function (polyfill: any) {

    var SWA = polyfill.WEB_AUDIO, SWB = polyfill.ONLY_ONE;

    var support: any = [];

    (function () {
        var audio = document.createElement("audio");
        if (audio.canPlayType) {
            var ogg = audio.canPlayType('audio/ogg; codecs="vorbis"');
            if (ogg) support.push(".ogg");
            var mp3 = audio.canPlayType("audio/mpeg");
            if (mp3) support.push(".mp3");
            var wav = audio.canPlayType('audio/wav; codecs="1"');
            if (wav) support.push(".wav");
            var mp4 = audio.canPlayType("audio/mp4");
            if (mp4) support.push(".mp4");
            var m4a = audio.canPlayType("audio/x-m4a");
            if (m4a) support.push(".m4a");
        }
    })();
    try {
        if (SWA) {
            var context = new (window.AudioContext || window.webkitAudioContext || window.mozAudioContext)();
            Audio._context = context;
            // check context integrity
            if (
                !context["createBufferSource"] ||
                !context["createGain"] ||
                !context["destination"] ||
                !context["decodeAudioData"]
            ) {
                throw 'context is incomplete';
            }
            if (polyfill.DELAY_CREATE_CTX)
                setTimeout(function () {
                    context = new (window.AudioContext || window.webkitAudioContext || window.mozAudioContext)();
                    Audio._context = context;
                }, 0);
        }
    } catch (error: any) {
        SWA = false;
        log("browser don't support web audio");
    }

    var loader: any = {

        cache: {},

        useWebAudio: true,

        loadBuffer: function (url: any, cb: any) {
            if (!SWA) return; // WebAudio Buffer

            var request = loader.getXMLHttpRequest();
            request.open("GET", url, true);
            request.responseType = "arraybuffer";

            // Our asynchronous callback
            request.onload = function () {
                if (request._timeoutId >= 0) {
                    clearTimeout(request._timeoutId);
                }
                context["decodeAudioData"](request.response, function (buffer: any) {
                    //success
                    cb(null, buffer);
                    //audio.setBuffer(buffer);
                }, function () {
                    //error
                    cb('decode error - ' + url);
                });
            };

            request.onerror = function () {
                cb('request error - ' + url);
            };
            if (request.ontimeout === undefined) {
                request._timeoutId = setTimeout(function () {
                    request.ontimeout();
                }, request.timeout);
            }
            request.ontimeout = function () {
                cb('request timeout - ' + url);
            };

            request.send();
        },

        load: function (realUrl: any, url: any, res: any, cb: any) {

            if (support.length === 0)
                return cb("can not support audio!");

            var audio = loader.getRes(url);
            if (audio)
                return cb(null, audio);

            if (loader.audioPath)
                realUrl = path.join(loader.audioPath, realUrl);

            var extname = path.extname(realUrl);

            var typeList = [extname];
            for (var i = 0; i < support.length; i++) {
                if (extname !== support[i]) {
                    typeList.push(support[i]);
                }
            }

            audio = new Audio(realUrl);
            loader.cache[url] = audio;
            this.loadAudioFromExtList(realUrl, typeList, audio, cb);
            return audio;
        },

        loadAudioFromExtList: function (realUrl: any, typeList: any, audio: any, cb: any) {
            if (typeList.length === 0) {
                var ERRSTR = "can not found the resource of audio! Last match url is : ";
                ERRSTR += realUrl.replace(/\.(.*)?$/, "(");
                support.forEach(function (ext: any) {
                    ERRSTR += ext + "|";
                });
                ERRSTR = ERRSTR.replace(/\|$/, ")");
                return cb({status: 520, errorMessage: ERRSTR}, null);
            }

            if (SWA && this.useWebAudio) {
                this.loadBuffer(realUrl, function (error: any, buffer: any) {
                    if (error)
                        log(error);

                    if (buffer)
                        audio.setBuffer(buffer);

                    cb(null, audio);
                });
                return;
            }

            var num = polyfill.ONE_SOURCE ? 1 : typeList.length;

            // Loading consistently uses the DOM
            var dom = document.createElement('audio');
            for (var i = 0; i < num; i++) {
                var source = document.createElement('source');
                source.src = path.changeExtname(realUrl, typeList[i]);
                dom.appendChild(source);
            }

            audio.setElement(dom);

            var timer = setTimeout(function () {
                if (dom.readyState === 0) {
                    failure();
                } else {
                    success();
                }
            }, 8000);

            var success: any = function () {
                dom.removeEventListener("canplaythrough", success, false);
                dom.removeEventListener("error", failure, false);
                dom.removeEventListener("emptied", success, false);
                if (polyfill.USE_LOADER_EVENT)
                    dom.removeEventListener(polyfill.USE_LOADER_EVENT, success, false);
                clearTimeout(timer);
                cb(null, audio);
            };
            var failure: any = function () {
                log('load audio failure - ' + realUrl);
                success();
            };
            dom.addEventListener("canplaythrough", success, false);
            dom.addEventListener("error", failure, false);
            if (polyfill.USE_LOADER_EVENT)
                dom.addEventListener(polyfill.USE_LOADER_EVENT, success, false);
        }
    };
    onLoaderReady(function (_uLoader: any) {
        _uLoader.register(["mp3", "ogg", "wav", "mp4", "m4a"], loader);
    });

    /**
     * audioEngine is the singleton object, it provide simple audio APIs.
     * @namespace
     */
    audioEngine = {
        _currMusic: null,
        _musicVolume: 1,

        features: polyfill,

        /**
         * Indicates whether any background music can be played or not.
         * @returns {boolean} <i>true</i> if the background music is playing, otherwise <i>false</i>
         */
        willPlayMusic: function () {
            return false;
        },

        /**
         * Play music.
         * @param url - The path of the music file without filename extension.
         * @param loop - Whether the music loop or not.
         * @example
         * //example
         * audioEngine.playMusic(path, false);
         */
        playMusic: function(url: any, loop: any){
            var bgMusic = this._currMusic;
            if (bgMusic && bgMusic.getPlaying()) {
                bgMusic.stop();
            }
            var musicVolume = this._musicVolume;
            var audio = loader.getRes(url);
            if (!audio) {
                loader.load(url, function () {
                    if (!audio.getPlaying() && !audio.interruptPlay) {
                        audio.setVolume(musicVolume);
                        audio.play(0, loop || false);
                    }
                });
                audio = loader.getRes(url);
            }
            audio.setVolume(musicVolume);
            audio.play(0, loop || false);

            this._currMusic = audio;
        },

        /**
         * Stop playing music.
         * @param {Boolean} [releaseData] If release the music data or not.As default value is false.
         * @example
         * //example
         * audioEngine.stopMusic();
         */
        stopMusic: function(releaseData: any){
            var audio = this._currMusic;
            if (audio) {
                var list = Audio.touchPlayList;
                for (var i=list.length-1; i>=0; --i) {
                    if (this[i] && this[i].audio === audio._element)
                        list.splice(i, 1);
                }

                audio.stop();
                this._currMusic = null;
                if (releaseData)
                    loader.release(audio.src);
            }
        },

        /**
         * Pause playing music.
         * @example
         * //example
         * audioEngine.pauseMusic();
         */
        pauseMusic: function () {
            var audio = this._currMusic;
            if (audio)
                audio.pause();
        },

        /**
         * Resume playing music.
         * @example
         * //example
         * audioEngine.resumeMusic();
         */
        resumeMusic: function () {
            var audio = this._currMusic;
            if (audio)
                audio.resume();
        },

        /**
         * Rewind playing music.
         * @example
         * //example
         * audioEngine.rewindMusic();
         */
        rewindMusic: function () {
            var audio = this._currMusic;
            if (audio) {
                audio.stop();
                audio.play();
            }
        },

        /**
         * The volume of the music max value is 1.0,the min value is 0.0 .
         * @returns {Number}
         * @example
         * //example
         * var volume = audioEngine.getMusicVolume();
         */
        getMusicVolume: function () {
            return this._musicVolume;
        },

        /**
         * Set the volume of music.
         * @param volume - Volume must be in 0.0~1.0 .
         * @example
         * //example
         * audioEngine.setMusicVolume(0.5);
         */
        setMusicVolume: function (volume: any) {
            volume = volume - 0;
            if (isNaN(volume)) volume = 1;
            if (volume > 1) volume = 1;
            if (volume < 0) volume = 0;

            this._musicVolume = volume;
            var audio = this._currMusic;
            if (audio) {
                audio.setVolume(volume);
            }
        },

        /**
         * Whether the music is playing.
         * @returns {Boolean} If is playing return true,or return false.
         * @example
         * //example
         *  if (audioEngine.isMusicPlaying()) {
         *      log("music is playing");
         *  }
         *  else {
         *      log("music is not playing");
         *  }
         */
        isMusicPlaying: function () {
            var audio = this._currMusic;
            if (audio) {
                return audio.getPlaying();
            } else {
                return false;
            }
        },

        _audioPool: {},
        _maxAudioInstance: 10,
        _effectVolume: 1,
        /**
         * Play sound effect.
         * @param url - The path of the sound effect with filename extension.
         * @param loop - Whether to loop the effect playing, default value is false
         * @returns {Number|null} the audio id
         * @example
         * //example
         * var soundId = audioEngine.playEffect(path);
         */
        playEffect: function (url: any, loop: any) {

            if (SWB && this._currMusic && this._currMusic.getPlaying()) {
                log('Browser is only allowed to play one audio');
                return null;
            }

            var effectList = this._audioPool[url];
            if (!effectList) {
                effectList = this._audioPool[url] = [];
            }

            for (var i = 0; i < effectList.length; i++) {
                if (!effectList[i].getPlaying()) {
                    break;
                }
            }

            if (!SWA && i > this._maxAudioInstance) {
                var first = effectList.shift();
                first.stop();
                effectList.push(first);
                i = effectList.length - 1;
                // log("Error: %s greater than %d", url, this._maxAudioInstance);
            }

            var audio: any;
            if (effectList[i]) {
                audio = effectList[i];
                audio.setVolume(this._effectVolume);
                audio.play(0, loop || false);
                return audio;
            }

            audio = loader.getRes(url);

            if (audio && SWA && audio._AUDIO_TYPE === 'AUDIO') {
                loader.release(url);
                audio = null;
            }

            if (audio) {

                if (SWA && audio._AUDIO_TYPE === 'AUDIO') {
                    loader.loadBuffer(url, function (error: any, buffer: any) {
                        audio.setBuffer(buffer);
                        audio.setVolume(audioEngine._effectVolume);
                        if (!audio.getPlaying())
                            audio.play(0, loop || false);
                    });
                } else {
                    audio = audio.cloneNode();
                    audio.setVolume(this._effectVolume);
                    audio.play(0, loop || false);
                    effectList.push(audio);
                    return audio;
                }

            }

            var cache = loader.useWebAudio;
            loader.useWebAudio = true;
            loader.load(url, function (audio: any) {
                audio = loader.getRes(url);
                audio = audio.cloneNode();
                audio.setVolume(audioEngine._effectVolume);
                audio.play(0, loop || false);
                effectList.push(audio);
            });
            loader.useWebAudio = cache;

            return audio;
        },

        /**
         * Set the volume of sound effects.
         * @param volume - Volume must be in 0.0~1.0 .
         * @example
         * //example
         * audioEngine.setEffectsVolume(0.5);
         */
        setEffectsVolume: function (volume: any) {
            volume = volume - 0;
            if (isNaN(volume)) volume = 1;
            if (volume > 1) volume = 1;
            if (volume < 0) volume = 0;

            this._effectVolume = volume;
            var audioPool = this._audioPool;
            for (var p in audioPool) {
                var audioList = audioPool[p];
                if (Array.isArray(audioList))
                    for (var i = 0; i < audioList.length; i++) {
                        audioList[i].setVolume(volume);
                    }
            }
        },

        /**
         * The volume of the effects max value is 1.0,the min value is 0.0 .
         * @returns {Number}
         * @example
         * //example
         * var effectVolume = audioEngine.getEffectsVolume();
         */
        getEffectsVolume: function () {
            return this._effectVolume;
        },

        /**
         * Pause playing sound effect.
         * @param audio - The return value of function playEffect.
         * @example
         * //example
         * audioEngine.pauseEffect(audioID);
         */
        pauseEffect: function (audio: any) {
            if (audio) {
                audio.pause();
            }
        },

        /**
         * Pause all playing sound effect.
         * @example
         * //example
         * audioEngine.pauseAllEffects();
         */
        pauseAllEffects: function () {
            var ap = this._audioPool;
            for (var p in ap) {
                var list = ap[p];
                for (var i = 0; i < ap[p].length; i++) {
                    if (list[i].getPlaying()) {
                        list[i].pause();
                    }
                }
            }
        },

        /**
         * Resume playing sound effect.
         * @param audio - The return value of function playEffect.
         * @audioID
         * //example
         * audioEngine.resumeEffect(audioID);
         */
        resumeEffect: function (audio: any) {
            if (audio)
                audio.resume();
        },

        /**
         * Resume all playing sound effect
         * @example
         * //example
         * audioEngine.resumeAllEffects();
         */
        resumeAllEffects: function () {
            var ap = this._audioPool;
            for (var p in ap) {
                var list = ap[p];
                for (var i = 0; i < ap[p].length; i++) {
                    list[i].resume();
                }
            }
        },

        /**
         * Stop playing sound effect.
         * @param audio - The return value of function playEffect.
         * @example
         * //example
         * audioEngine.stopEffect(audioID);
         */
        stopEffect: function (audio: any) {
            if (audio) {
                audio.stop();
            }
        },

        /**
         * Stop all playing sound effects.
         * @example
         * //example
         * audioEngine.stopAllEffects();
         */
        stopAllEffects: function () {
            var ap = this._audioPool;
            for (var p in ap) {
                var list = ap[p];
                for (var i = 0; i < list.length; i++) {
                    list[i].stop();
                }
                list.length = 0;
            }
            ap.length = 0;
        },

        /**
         * Unload the preloaded effect from internal buffer
         * @param url - * @example
         * //example
         * audioEngine.unloadEffect(EFFECT_FILE);
         */
        unloadEffect: function (url: any) {
            if (!url) {
                return;
            }

            loader.release(url);
            var pool = this._audioPool[url];
            if (pool) {
                for (var i = 0; i < pool.length; i++) {
                    pool[i].stop();
                }
                pool.length = 0;
            }
            delete this._audioPool[url];
        },

        /**
         * End music and effects.
         */
        end: function () {
            this.stopMusic();
            this.stopAllEffects();
        },

        _pauseCache: [],
        _pausePlaying: function () {
            var bgMusic = this._currMusic;
            if (bgMusic && bgMusic.getPlaying()) {
                bgMusic.pause();
                this._pauseCache.push(bgMusic);
            }
            var ap = this._audioPool;
            for (var p in ap) {
                var list = ap[p];
                for (var i = 0; i < ap[p].length; i++) {
                    if (list[i].getPlaying()) {
                        list[i].pause();
                        this._pauseCache.push(list[i]);
                    }
                }
            }
        },

        _resumePlaying: function () {
            var list = this._pauseCache;
            for (var i = 0; i < list.length; i++) {
                list[i].resume();
            }
            list.length = 0;
        }
    };

})((window as any).__audioSupport)
})
