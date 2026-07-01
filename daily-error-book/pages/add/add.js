const storage = require('../../utils/storage.js');
const data = require('../../data/subjects.js');

Page({
  data: {
    isEdit: false,
    editId: null,
    form: {
      subject: '',
      title: '',
      content: '',
      answer: '',
      myAnswer: '',
      knowledgePoints: [],
      errorType: '',
      difficulty: 2,
      source: '',
      images: []
    },
    subjects: [],
    errorTypes: [],
    sources: [],
    difficulties: [],
    knowledgeInput: ''
  },

  onLoad(options) {
    this.loadOptions();
    if (options.id) {
      this.loadForEdit(options.id);
    }
  },

  loadOptions() {
    this.setData({
      subjects: data.subjects || [],
      errorTypes: data.errorTypes || [],
      sources: data.sources || [],
      difficulties: data.difficulties || []
    });
  },

  loadForEdit(id) {
    const error = storage.getError(id);
    if (!error) {
      wx.showToast({ title: '错题不存在', icon: 'none' });
      return;
    }
    this.setData({
      isEdit: true,
      editId: id,
      form: {
        subject: error.subject || '',
        title: error.title || '',
        content: error.content || '',
        answer: error.answer || '',
        myAnswer: error.myAnswer || '',
        knowledgePoints: error.knowledgePoints || [],
        errorType: error.errorType || '',
        difficulty: error.difficulty || 2,
        source: error.source || '',
        images: error.images || []
      }
    });
    wx.setNavigationBarTitle({ title: '编辑错题' });
  },

  onSubjectChange(e) {
    const subject = e.currentTarget.dataset.subject;
    this.setData({ 'form.subject': subject });
  },

  onInput(e) {
    const key = e.currentTarget.dataset.key;
    this.setData({
      ['form.' + key]: e.detail.value
    });
  },

  onKnowledgeInput(e) {
    this.setData({ knowledgeInput: e.detail.value });
  },

  onErrorTypeChange(e) {
    const key = e.currentTarget.dataset.key;
    this.setData({ 'form.errorType': key });
  },

  onDifficultyChange(e) {
    const level = Number(e.currentTarget.dataset.level);
    this.setData({ 'form.difficulty': level });
  },

  onSourceChange(e) {
    const key = e.currentTarget.dataset.key;
    this.setData({ 'form.source': key });
  },

  onAddKnowledgePoint() {
    const value = (this.data.knowledgeInput || '').trim();
    if (!value) {
      return;
    }
    const points = this.data.form.knowledgePoints.slice();
    if (points.indexOf(value) !== -1) {
      wx.showToast({ title: '已存在该知识点', icon: 'none' });
      return;
    }
    points.push(value);
    this.setData({
      'form.knowledgePoints': points,
      knowledgeInput: ''
    });
  },

  onRemoveKnowledgePoint(e) {
    const index = e.currentTarget.dataset.index;
    const points = this.data.form.knowledgePoints.slice();
    points.splice(index, 1);
    this.setData({ 'form.knowledgePoints': points });
  },

  chooseImage() {
    const count = 9 - this.data.form.images.length;
    if (count <= 0) {
      wx.showToast({ title: '最多上传9张图片', icon: 'none' });
      return;
    }
    if (wx.chooseMedia) {
      wx.chooseMedia({
        count: count,
        mediaType: ['image'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          const newImages = (res.tempFiles || []).map(f => f.tempFilePath);
          this.setData({
            'form.images': this.data.form.images.concat(newImages)
          });
        }
      });
    } else {
      wx.chooseImage({
        count: count,
        sourceType: ['album', 'camera'],
        success: (res) => {
          this.setData({
            'form.images': this.data.form.images.concat(res.tempFilePaths)
          });
        }
      });
    }
  },

  previewImage(e) {
    const src = e.currentTarget.dataset.src;
    wx.previewImage({
      current: src,
      urls: this.data.form.images
    });
  },

  removeImage(e) {
    const index = e.currentTarget.dataset.index;
    const images = this.data.form.images.slice();
    images.splice(index, 1);
    this.setData({ 'form.images': images });
  },

  validateForm() {
    const form = this.data.form;
    if (!form.subject) {
      return { valid: false, message: '请选择学科' };
    }
    if (!form.title || !form.title.trim()) {
      return { valid: false, message: '请输入题目标题' };
    }
    return { valid: true, message: '' };
  },

  onSubmit() {
    const result = this.validateForm();
    if (!result.valid) {
      wx.showToast({ title: result.message, icon: 'none' });
      return;
    }
    const form = this.data.form;
    const errorData = {
      subject: form.subject,
      title: form.title.trim(),
      content: form.content,
      answer: form.answer,
      myAnswer: form.myAnswer,
      knowledgePoints: form.knowledgePoints,
      errorType: form.errorType,
      difficulty: form.difficulty,
      source: form.source,
      images: form.images
    };
    if (this.data.isEdit) {
      const existing = storage.getError(this.data.editId);
      const updated = Object.assign({}, existing, errorData);
      storage.updateError(updated);
      wx.showToast({ title: '保存成功', icon: 'success' });
    } else {
      storage.addError(errorData);
      wx.showToast({ title: '添加成功', icon: 'success' });
    }
    setTimeout(() => {
      wx.navigateBack();
    }, 800);
  }
});
