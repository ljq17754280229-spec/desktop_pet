/**
 * 音频管理器 - Audio Manager
 * ===========================
 * 管理小宝的唱歌功能，独立模块方便维护
 */

window.AudioManager = {
  currentAudio: null,
  isPlaying: false,

  /**
   * 播放指定歌曲
   * @param {string} songFile - 音频文件名（如 "song1.mp3"）
   * @param {Function} speakFn - 说话函数
   * @param {Function} setMoodFn - 切换表情函数
   */
  play: function (songFile, speakFn, setMoodFn) {
    // 如果正在播放，先停掉
    this.stop();

    const songName = songFile.replace(/\.[^.]+$/, ''); // 去掉扩展名作为歌名
    const audioPath = `../assets/audio/${songFile}`;

    this.currentAudio = new Audio(audioPath);
    this.isPlaying = true;

    // 每首歌的专属对话与情绪
    const songDialogues = {
      '城南花已开': {
        startMood: 'sad',
        startLine: '是不是心情不好，俺在这陪着你呢',
        endMood: 'love',
        endLine: '不管怎样，小宝一直都在你身边哦 ♡',
      },
      'K-391 - Solstice': {
        startMood: 'idle',
        startLine: '好悠闲的旋律~ 放松一下吧 🎶',
        endMood: 'idle',
        endLine: '听完整个人都轻松了呢~',
      },
      'Tobu _ Itro - Sunburst': {
        startMood: 'happy',
        startLine: '阳光灿烂的感觉！跟着节奏摇起来~ ☀️',
        endMood: 'idle',
        endLine: '像被阳光照到了一样暖暖的~',
      },
      'Toby Fox - His Theme': {
        startMood: 'love',
        startLine: '这首歌好温柔...小宝最喜欢了 ♡',
        endMood: 'love',
        endLine: '每次听完都觉得世界很美好呢~',
      },
      '海海海': {
        startMood: 'happy',
        startLine: '海海海~ 一起去看海吧！🌊',
        endMood: 'idle',
        endLine: '好想和小宝一起去海边散步呀~',
      },
    };

    // 匹配当前歌曲的专属对话
    const matchedKey = Object.keys(songDialogues).find(key => songFile.includes(key));
    const dialogue = matchedKey ? songDialogues[matchedKey] : null;

    if (dialogue) {
      setMoodFn(dialogue.startMood);
      speakFn(dialogue.startLine);
    } else {
      setMoodFn('happy');
      speakFn(`🎵 正在播放：${songName}`);
    }

    this.currentAudio.play().catch(err => {
      console.error('音频播放失败:', err);
      speakFn('呜...这首歌放不了...');
      setMoodFn('sad');
      this.isPlaying = false;
    });

    // 播放结束后自动恢复
    this.currentAudio.addEventListener('ended', () => {
      this.isPlaying = false;
      this.currentAudio = null;
      if (dialogue) {
        setMoodFn(dialogue.endMood);
        speakFn(dialogue.endLine);
      } else {
        setMoodFn('idle');
        speakFn('唱完啦~ 喜欢小宝的歌吗？♡');
      }
    });
  },

  /**
   * 停止当前播放
   */
  stop: function () {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    this.isPlaying = false;
  }
};
