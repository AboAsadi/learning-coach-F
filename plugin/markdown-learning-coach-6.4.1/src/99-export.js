// ---- 99-export.js ----
// Default export remains the standalone Plugin.
MarkdownLearningCoachV5Plugin.moduleApiVersion = 1;
MarkdownLearningCoachV5Plugin.createModule = (Base, services) => {
  if(typeof Base !== 'function' || services?.apiVersion !== 1) throw Error('Unsupported Learning Coach module host');
  return new (makeLearningCoachClass(Base))(services);
};
module.exports = MarkdownLearningCoachV5Plugin;
