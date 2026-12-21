import { Component } from './uComponent.js'
import { audioEngine } from '../../../audio/uAudio.js'
import { loader } from '../../uBoot.js'
import { uStudio } from '../CocoStudio.js'
/**
 * The audio component for Cocostudio.
 * @class * @extends uStudio.Component
 */
uStudio.ComAudio = uStudio.Component.extend(/** @lends uStudio.ComAudio# */{
    _filePath: "",
    _loop: false,

    /**
     * Construction of uStudio.ComAudio
     */
    ctor: function () {
        Component.prototype.ctor.call(this);
        this._name = "Audio";
        uStudio.ComAudio.prototype.init.call(this);
    },

    /**
     * Initializes a uStudio.ComAudio.
     * @returns {boolean}
     */
    init: function () {
        return true;
    },

    /**
     * The callback calls when a audio component enter stage.
     * @override
     */
    onExit: function () {
        this.stopBackgroundMusic(true);
        this.stopAllEffects();
    },

    /**
     * Stops all audios.
     */
    end: function () {
        audioEngine.end();
    },

    /**
     * Preload background music resource
     * @param pszFilePath - */
    preloadBackgroundMusic: function (pszFilePath: any) {
        loader.load(pszFilePath);
    },

    /**
     * Play background music
     * @param {String} [pszFilePath]
     * @param {Boolean} [loop]
     */
    playBackgroundMusic: function (pszFilePath: any, loop: any) {
        if(pszFilePath){
            audioEngine.playMusic(pszFilePath, loop);
        }else{
            audioEngine.playMusic(this._filePath, this._loop);
        }
    },

    /**
     * Stop background music
     * @param releaseData - */
    stopBackgroundMusic: function (releaseData: any) {
        audioEngine.stopMusic(releaseData);
    },

    /**
     * Pause background music
     */
    pauseBackgroundMusic: function () {
        audioEngine.pauseMusic();
    },

    /**
     * Resume background music
     */
    resumeBackgroundMusic: function () {
        audioEngine.resumeMusic();
    },

    /**
     * Rewind background music
     */
    rewindBackgroundMusic: function () {
        audioEngine.rewindMusic();
    },

    /**
     * Indicates whether any background music can be played or not.
     * @returns {boolean}
     */
    willPlayBackgroundMusic: function () {
        return audioEngine.willPlayMusic();
    },

    /**
     * Whether the music is playing.
     * @returns {Boolean}
     */
    isBackgroundMusicPlaying: function () {
        return audioEngine.isMusicPlaying();
    },

    /**
     * The volume of the music max value is 1.0,the min value is 0.0 .
     * @returns {Number}
     */
    getBackgroundMusicVolume: function () {
        return audioEngine.getMusicVolume();
    },

    /**
     * Set the volume of music.
     * @param volume - must be in 0.0~1.0 .
     */
    setBackgroundMusicVolume: function (volume: any) {
        audioEngine.setMusicVolume(volume);
    },

    /**
     * The volume of the effects max value is 1.0,the min value is 0.0 .
     * @returns {Number}
     */
    getEffectsVolume: function () {
        return audioEngine.getEffectsVolume();
    },

    /**
     * Set the volume of sound effects.
     * @param volume - */
    setEffectsVolume: function (volume: any) {
        audioEngine.setEffectsVolume(volume);
    },

    /**
     * Play sound effect.
     * @param {String} [pszFilePath]
     * @param {Boolean} [loop]
     * @returns {Boolean}
     */
    playEffect: function (pszFilePath: any, loop: any) {
        if (pszFilePath)
            return audioEngine.playEffect(pszFilePath, loop);
         else
            return audioEngine.playEffect(this._filePath, this._loop);
    },

    /**
     * Pause playing sound effect.
     * @param soundId - */
    pauseEffect: function (soundId: any) {
        audioEngine.pauseEffect(soundId);
    },

    /**
     * Pause all effects
     */
    pauseAllEffects: function () {
        audioEngine.pauseAllEffects();
    },

    /**
     * Resume effect
     * @param soundId - */
    resumeEffect: function (soundId: any) {
        audioEngine.resumeEffect(soundId);
    },

    /**
     * Resume all effects
     */
    resumeAllEffects: function () {
        audioEngine.resumeAllEffects();
    },

    /**
     * Stop effect
     * @param soundId - */
    stopEffect: function (soundId: any) {
        audioEngine.stopEffect(soundId);
    },

    /**
     * stop all effects
     */
    stopAllEffects: function () {
        audioEngine.stopAllEffects();
    },

    /**
     * Preload effect
     * @param pszFilePath - */
    preloadEffect: function (pszFilePath: any) {
        loader.getRes(pszFilePath);
        this.setFile(pszFilePath);
        this.setLoop(false);
    },

    /**
     * Unload effect
     * @param pszFilePath - */
    unloadEffect: function (pszFilePath: any) {
        audioEngine.unloadEffect(pszFilePath);
    },

    /**
     * File path setter
     * @param pszFilePath - */
    setFile: function (pszFilePath: any) {
        this._filePath = pszFilePath;
    },

    /**
     * Sets audio component whether plays loop
     * @param loop - */
    setLoop: function (loop: any) {
        this._loop = loop;
    },

    /**
     * Returns the file path of audio component.
     * @returns {string}
     */
    getFile: function () {
        return this._filePath;
    },

    /**
     * Returns audio component whether plays loop
     * @returns {boolean}
     */
    isLoop: function () {
        return this._loop;
    }
});

/**
 * allocates and initializes a ComAudio.
 * @deprecated since v3.0, please use new construction instead.
 * @returns {uStudio.ComAudio}
 * @example
 * // example
 * var com = uStudio.ComAudio.create();
 */
uStudio.ComAudio.create = function () {
    return new uStudio.ComAudio();
};