import { useSyncExternalStore } from 'react'

export type Language = 'en' | 'bn'
const STORAGE_KEY = 'doodlenest.language.v1'
let current: Language = readLanguage()
const listeners = new Set<() => void>()
function readLanguage(): Language {
  try { return localStorage.getItem(STORAGE_KEY) === 'bn' ? 'bn' : 'en' } catch { return 'en' }
}
export function getLanguage() { return current }
export function setLanguage(language: Language) {
  if (current === language) return
  current = language
  try { localStorage.setItem(STORAGE_KEY, language) } catch {}
  listeners.forEach((listener) => listener())
}
export function useLanguage(): Language {
  return useSyncExternalStore<Language>(
    (listener) => { listeners.add(listener); return () => listeners.delete(listener) },
    () => current,
    () => 'en',
  )
}

// UI translations. Canvas, SVG art, note editors, and user-entered page names
// are intentionally excluded so editable content remains exactly as entered.
const bn: Record<string, string> = {
  'DoodleNest Whiteboard': 'ডুডলনেস্ট হোয়াইটবোর্ড', 'Hide pages': 'পৃষ্ঠা লুকান', 'Show pages': 'পৃষ্ঠা দেখান',
  'Saved': 'সংরক্ষিত', 'Saving…': 'সংরক্ষণ হচ্ছে…', 'Session only': 'শুধু এই সেশন', 'Save notebook': 'নোটবুক সংরক্ষণ',
  'Saved on this device · Save now': 'এই ডিভাইসে সংরক্ষিত · এখনই সংরক্ষণ', 'Storage unavailable. Save a backup': 'স্টোরেজ নেই। ব্যাকআপ নিন',
  'Saving changes…': 'পরিবর্তন সংরক্ষণ হচ্ছে…', 'Notebook saved on this device': 'নোটবুক এই ডিভাইসে সংরক্ষিত হয়েছে',
  'Pages': 'পৃষ্ঠা', 'New page': 'নতুন পৃষ্ঠা', 'Notes': 'নোট', 'Export': 'এক্সপোর্ট', 'Share': 'শেয়ার', 'Undo': 'পূর্বাবস্থায়', 'Redo': 'পুনরায় করুন',
  'Search notebook': 'নোটবুক খুঁজুন', 'Templates': 'টেমপ্লেট', 'Template library': 'টেমপ্লেট লাইব্রেরি', 'Icon packs': 'আইকন প্যাক',
  'Settings': 'সেটিংস', 'Help & shortcuts': 'সহায়তা ও শর্টকাট', 'More tools': 'আরও টুল', 'Language': 'ভাষা', 'Choose app display language.': 'অ্যাপের ভাষা নির্বাচন করুন।',
  'Default background for new pages': 'নতুন পৃষ্ঠার ডিফল্ট পটভূমি', 'Mouse wheel': 'মাউস হুইল', 'Zoom': 'জুম', 'Pan': 'প্যান', 'Snap to grid': 'গ্রিডে স্ন্যাপ',
  'Connect arrows to shapes': 'তীরকে শেপের সঙ্গে যুক্ত করুন', 'Arrows follow shapes when they move.': 'শেপ সরালে তীরও সঙ্গে সরবে।',
  'Keep drawing tool active': 'ড্রয়িং টুল চালু রাখুন', 'Draw multiple shapes without reselecting the tool.': 'টুল আবার না বেছে একাধিক শেপ আঁকুন।',
  'Show canvas tips': 'ক্যানভাসের টিপস দেখান', 'Notebook storage': 'নোটবুক স্টোরেজ',
  'This browser saves your work. Backup includes pages and notes. Use Export library for saved designs and favorites.': 'এই ব্রাউজারে কাজ সংরক্ষিত হয়। ব্যাকআপে পৃষ্ঠা ও নোট থাকে। সংরক্ষিত ডিজাইন ও পছন্দের আইটেমের জন্য লাইব্রেরি এক্সপোর্ট করুন।',
  'This window cannot autosave. Open DoodleNest Whiteboard in a regular browser tab for local storage.': 'এই উইন্ডোতে অটো-সেভ হয় না। লোকাল স্টোরেজের জন্য সাধারণ ব্রাউজার ট্যাবে DoodleNest খুলুন।',
  'Backup': 'ব্যাকআপ', 'Import': 'ইমপোর্ট', 'Save now': 'এখনই সংরক্ষণ', 'Rename notebook': 'নোটবুকের নাম বদলান',
  'Import file': 'ফাইল ইমপোর্ট', 'DoodleNest backup or Excalidraw': 'DoodleNest ব্যাকআপ বা Excalidraw', 'Download backup': 'ব্যাকআপ ডাউনলোড',
  'Search pages, notes and drawings…': 'পৃষ্ঠা, নোট ও আঁকা খুঁজুন…', 'Select': 'নির্বাচন', 'Hand (pan)': 'হাত (প্যান)', 'Rectangle': 'আয়তক্ষেত্র',
  'Diamond': 'রম্বস', 'Ellipse': 'উপবৃত্ত', 'Arrow': 'তীর', 'Line': 'রেখা', 'Draw': 'আঁকুন', 'Text': 'লেখা', 'Sticky note': 'স্টিকি নোট',
  'Insert image': 'ছবি যোগ করুন', 'Eraser': 'মুছুন', 'Highlighter': 'হাইলাইটার', 'Triangle': 'ত্রিভুজ', 'Hexagon': 'ষড়ভুজ', 'Cloud': 'মেঘ',
  'Laser pointer': 'লেজার পয়েন্টার', 'Zoom out': 'ছোট করুন', 'Zoom in': 'বড় করুন', 'Zoom options': 'জুমের অপশন', 'Zoom to fit': 'সবটুকু দেখান',
  'Canvas background': 'ক্যানভাসের পটভূমি', 'Focus mode': 'ফোকাস মোড', 'Search': 'খুঁজুন', 'Blank page': 'খালি পৃষ্ঠা', 'Packs': 'প্যাক',
  'All icons': 'সব আইকন', 'Favorites': 'পছন্দের', 'Recent': 'সাম্প্রতিক', 'All packs': 'সব প্যাক', 'Select all': 'সব নির্বাচন', 'Deselect all': 'সব বাদ দিন',
  'Check a box to select the entire pack': 'পুরো প্যাক নিতে টিক দিন', 'Select one or more icons': 'এক বা একাধিক আইকন বাছুন', 'Clear': 'মুছুন',
  'Add to canvas': 'ক্যানভাসে যোগ করুন', 'Labels': 'লেবেল', 'Connect': 'যুক্ত করুন', 'Review selection': 'নির্বাচন দেখুন', 'Return to icons': 'আইকনে ফিরুন',
  'Clear selection': 'নির্বাচন মুছুন', 'Search 180 icons': '১৮০টি আইকন খুঁজুন', 'Search icons': 'আইকন খুঁজুন', 'Add to favorites': 'পছন্দে যোগ করুন',
  'Remove from favorites': 'পছন্দ থেকে সরান', 'Add editable names under icons': 'আইকনের নিচে সম্পাদনাযোগ্য নাম দিন',
  'Join icons with arrows in selection order': 'নির্বাচনের ক্রমে আইকন তীর দিয়ে যুক্ত করুন', 'Insert on this page': 'এই পাতায় যোগ করুন',
  'Download selected icons': 'নির্বাচিত আইকন ডাউনলোড', 'Save SVG': 'SVG সেভ করুন', 'Save ZIP': 'ZIP সেভ করুন',
  'Desktop & devices': 'কম্পিউটার ও ডিভাইস', 'Feelings': 'অনুভূতি', 'CCNA networking': 'CCNA নেটওয়ার্কিং', 'Programming': 'প্রোগ্রামিং',
  'Human poses': 'মানুষের ভঙ্গি', 'Cars & transport': 'গাড়ি ও যানবাহন', 'People & roles': 'মানুষ ও পেশা', 'Apps & files': 'অ্যাপ ও ফাইল', 'Effects': 'ইফেক্ট',
  'Export area': 'এক্সপোর্টের অংশ', 'Current page': 'বর্তমান পৃষ্ঠা', 'All pages': 'সব পৃষ্ঠা', 'Selection only': 'শুধু নির্বাচন', 'Resolution': 'রেজোলিউশন',
  'Transparent background': 'স্বচ্ছ পটভূমি', 'Copy image': 'ছবি কপি', 'Download PNG': 'PNG ডাউনলোড', 'Download SVG': 'SVG ডাউনলোড',
  'Download PDF': 'PDF ডাউনলোড', 'DoodleNest backup': 'DoodleNest ব্যাকআপ',
  'One sheet per canvas, ready to print. Private page notes are not included.': 'প্রতি ক্যানভাসে একটি প্রিন্ট-উপযোগী পৃষ্ঠা। ব্যক্তিগত নোট এতে থাকবে না।',
  'Editable .inkflow file including the drawings and page notes. Import it from the notebook menu.': 'সম্পাদনাযোগ্য .inkflow ফাইলে আঁকা ও পৃষ্ঠার নোট থাকবে। নোটবুক মেনু থেকে ইমপোর্ট করুন।',
  'Page notes': 'পৃষ্ঠার নোট', 'New note': 'নতুন নোট', 'Note title': 'নোটের শিরোনাম', 'Untitled note': 'শিরোনামহীন নোট',
  'To canvas': 'ক্যানভাসে নিন', 'Save note': 'নোট সংরক্ষণ', 'Close notes': 'নোট বন্ধ', 'Copy note': 'নোট কপি', 'Delete note': 'নোট মুছুন',
  'Download as text': 'টেক্সট হিসেবে ডাউনলোড', 'Note to board': 'নোট থেকে বোর্ড', 'Turn notes into a board': 'নোট থেকে বোর্ড তৈরি করুন',
  'One list, four editable layouts.': 'একটি তালিকা, চারটি সম্পাদনাযোগ্য বিন্যাস।', 'Try it out': 'চেষ্টা করুন', 'Blocks': 'ব্লক', 'Create': 'তৈরি',
  'My library': 'আমার লাইব্রেরি', 'Save your own': 'নিজেরটি সংরক্ষণ', 'Import library': 'লাইব্রেরি ইমপোর্ট',
  'Export library': 'লাইব্রেরি এক্সপোর্ট', 'All': 'সব', 'Planning': 'পরিকল্পনা', 'Ideas': 'আইডিয়া', 'Diagrams': 'ডায়াগ্রাম', 'Study': 'পড়াশোনা',
  'Design': 'নকশা', 'Team': 'দল', 'Original': 'মূল', 'Coast': 'সমুদ্র', 'Sunset': 'সূর্যাস্ত', 'Meadow': 'সবুজ মাঠ', 'Graphite': 'গ্রাফাইট',
  'Search templates & blocks': 'টেমপ্লেট ও ব্লক খুঁজুন', 'Search templates and blocks': 'টেমপ্লেট ও ব্লক খুঁজুন',
  'Add to current canvas': 'বর্তমান ক্যানভাসে যোগ করুন', 'Use template': 'টেমপ্লেট ব্যবহার করুন', 'Use on new page': 'নতুন পৃষ্ঠায় ব্যবহার',
  'Preview': 'প্রিভিউ', 'Rename': 'নাম বদলান', 'Delete': 'মুছুন', 'Close': 'বন্ধ', 'Cancel': 'বাতিল', 'Done': 'সম্পন্ন', 'Save': 'সংরক্ষণ',
  'Canvas': 'ক্যানভাস', 'Tools': 'টুল', 'Shortcuts': 'শর্টকাট', 'Navigate the canvas': 'ক্যানভাসে চলাচল', 'Edit anything': 'যেকোনো কিছু সম্পাদনা',
  'Draw and connect': 'আঁকুন ও যুক্ত করুন', 'Work with a group': 'একসঙ্গে সাজান', 'Reuse a layout': 'বিন্যাস আবার ব্যবহার', 'Pick icons': 'আইকন বাছুন',
  'Keep a notebook': 'নোটবুক রাখুন',
  'Hold Space and drag to pan, or choose the hand tool. Scroll or pinch to zoom. Use the fit button to find all your drawings.': 'প্যান করতে Space ধরে টানুন বা হাত টুল নিন। স্ক্রল/পিঞ্চে জুম করুন। সব আঁকা দেখতে ফিট বাটন চাপুন।',
  'Double-click a shape, sticky note or empty space to type. Click outside the text to save. Double-tap on touchscreens.': 'শেপ, স্টিকি নোট বা ফাঁকা জায়গায় ডাবল-ক্লিক করে লিখুন। বাইরে ক্লিক করলে সেভ হবে। টাচস্ক্রিনে ডাবল-ট্যাপ করুন।',
  'Hold Shift while drawing to make equal sides or a straight line. Drag an arrow between two shapes to connect them.': 'সমান বাহু বা সোজা রেখার জন্য আঁকার সময় Shift ধরুন। দুই শেপের মধ্যে তীর টেনে যুক্ত করুন।',
  'Drag a selection box or Shift-click to select multiple items. Use the formatting bar to group and align them.': 'বক্স টেনে বা Shift-ক্লিক করে একাধিক বস্তু বাছুন। ফরম্যাট বারে গ্রুপ ও সারিবদ্ধ করুন।',
  'Open Templates for a new page, or Blocks to insert a group on this canvas. Use Note to board to turn a list into a diagram or checklist.': 'নতুন পাতার জন্য Templates, একই ক্যানভাসে বসাতে Blocks খুলুন। Note to board দিয়ে তালিকাকে ডায়াগ্রাম বা চেকলিস্ট বানান।',
  'Choose icons across packs or check a whole pack. Turn on Labels for editable names and Connect for arrows in selection order.': 'বিভিন্ন প্যাক থেকে আইকন বাছুন বা পুরো প্যাকে টিক দিন। সম্পাদনাযোগ্য নামের জন্য Labels, ক্রমানুসারে তীরের জন্য Connect চালু করুন।',
  'Use New page for a fresh canvas. Open Notes to write on the current page. Back up the notebook from the title menu.': 'নতুন ক্যানভাসের জন্য New page চাপুন। বর্তমান পাতায় লিখতে Notes খুলুন। শিরোনাম মেনু থেকে নোটবুক ব্যাকআপ নিন।',
  'Report an issue on GitHub': 'GitHub-এ সমস্যা জানান', 'No icons found': 'কোনো আইকন পাওয়া যায়নি', 'No favorite icons yet': 'এখনো কোনো পছন্দের আইকন নেই',
  'No recent icons': 'সাম্প্রতিক আইকন নেই', 'No results in this notebook.': 'এই নোটবুকে কোনো ফলাফল নেই।', 'No matches in this notebook.': 'এই নোটবুকে মেলেনি।',
  'Open': 'খুলুন', 'Browse templates': 'টেমপ্লেট দেখুন', 'Building blocks': 'বিল্ডিং ব্লক', 'Charts': 'চার্ট', 'Dots': 'ডট', 'Flow': 'ফ্লো', 'Grid': 'গ্রিড',
  'Lines': 'রেখা', 'Scroll': 'স্ক্রল', 'Stickers': 'স্টিকার', 'Systems': 'সিস্টেম', 'UI': 'ইউআই', 'Clear canvas': 'ক্যানভাস পরিষ্কার করুন',
  'Export your saved items and favorites together as an .inklib file.': 'সংরক্ষিত আইটেম ও পছন্দেরগুলো একসঙ্গে .inklib ফাইল হিসেবে এক্সপোর্ট করুন।',
  'Preview a block or tap + to add it to this page.': 'ব্লকের প্রিভিউ দেখুন অথবা + চাপুন এই পাতায় যোগ করতে।',
  'Save a page you like, or select a few objects on the canvas to keep as a reusable block.': 'পছন্দের পৃষ্ঠা সেভ করুন, অথবা ক্যানভাসে কয়েকটি বস্তু বেছে পুনর্ব্যবহারযোগ্য ব্লক হিসেবে রাখুন।',
  'No favorites yet': 'এখনো পছন্দের কিছু নেই', 'Nothing used yet': 'এখনো কিছু ব্যবহার করা হয়নি', 'Start your own collection': 'নিজের সংগ্রহ শুরু করুন',
  'Tap the heart on any template or block to keep it here.': 'যেকোনো টেমপ্লেট বা ব্লকে হৃদয় আইকন চাপুন এখানে রাখতে।', 'The next template or block you use will appear here.': 'পরের ব্যবহৃত টেমপ্লেট বা ব্লক এখানে দেখা যাবে।',
  'My Notebook': 'আমার নোটবুক', 'Duplicate': 'ডুপ্লিকেট', 'Group': 'গ্রুপ', 'Ungroup': 'গ্রুপ ভাঙুন', 'Edit text': 'লেখা সম্পাদনা',
  'Move in layers': 'লেয়ারে সরান', 'Fit to content': 'বিষয়বস্তু ফিট করুন', 'Fit selection': 'নির্বাচন ফিট করুন', 'Actual size': 'প্রকৃত আকার',
  'Insert a block': 'ব্লক যোগ করুন', 'Duplicate page': 'পৃষ্ঠা ডুপ্লিকেট', 'Clear page': 'পৃষ্ঠা খালি করুন', 'Delete page': 'পৃষ্ঠা মুছুন', 'Rename page': 'পৃষ্ঠার নাম বদলান',
  'Untitled': 'শিরোনামহীন', 'Search pages': 'পৃষ্ঠা খুঁজুন', 'Notes on this page': 'এই পৃষ্ঠার নোট', 'Add note': 'নোট যোগ করুন', 'Insert': 'যোগ করুন',
  'Copy': 'কপি', 'Paste': 'পেস্ট', 'Cut': 'কাট', 'PNG': 'PNG', 'SVG': 'SVG', 'PDF': 'PDF',
  'API exchange': 'API বিনিময়', 'Access point': 'অ্যাক্সেস পয়েন্ট', 'Actions': 'কাজ', 'App architecture': 'অ্যাপ আর্কিটেকচার', 'Bar chart': 'বার চার্ট',
  'Brainstorm': 'ব্রেইনস্টর্ম', 'Bridge': 'ব্রিজ', 'Browser window': 'ব্রাউজার উইন্ডো', 'Business model': 'ব্যবসায়িক মডেল', 'Calendar date': 'ক্যালেন্ডারের তারিখ',
  'Checklist': 'চেকলিস্ট', 'Cloud service': 'ক্লাউড সেবা', 'Cornell notes': 'কর্নেল নোট', 'Customer journey': 'গ্রাহক যাত্রা', 'Daily focus': 'দৈনিক লক্ষ্য',
  'Daily slots': 'দৈনিক সময়সূচি', 'Dashboard layout': 'ড্যাশবোর্ড বিন্যাস', 'Database': 'ডেটাবেস', 'Database schema': 'ডেটাবেস স্কিমা',
  'Decision branch': 'সিদ্ধান্তের শাখা', 'Definition card': 'সংজ্ঞা কার্ড', 'Empathy map': 'সহমর্মিতা মানচিত্র', 'Entity table': 'এন্টিটি টেবিল',
  'Essay outline': 'প্রবন্ধের রূপরেখা', 'Feedback loop': 'ফিডব্যাক চক্র', 'Fishbone diagram': 'ফিশবোন ডায়াগ্রাম', 'Five whys': 'পাঁচটি কেন',
  'Flashcards': 'ফ্ল্যাশকার্ড', 'Four quadrants': 'চার চতুর্ভুজ', 'Goal & measure': 'লক্ষ্য ও পরিমাপ', 'Goal progress': 'লক্ষ্যের অগ্রগতি',
  'Habit tracker': 'অভ্যাস ট্র্যাকার', 'Idea banner': 'আইডিয়া ব্যানার', 'Idea bloom': 'আইডিয়ার প্রস্ফুটন', 'Kanban board': 'কানবান বোর্ড',
  'Landing page': 'ল্যান্ডিং পেজ', 'Launch plan': 'চালুর পরিকল্পনা', 'Meeting notes': 'মিটিং নোট', 'Mind map': 'মাইন্ড ম্যাপ', 'Mobile wireframes': 'মোবাইল ওয়্যারফ্রেম',
  'Observation log': 'পর্যবেক্ষণ লগ', 'Org chart': 'সংগঠন চার্ট', 'Priority matrix': 'অগ্রাধিকার ম্যাট্রিক্স', 'Project roadmap': 'প্রকল্পের রোডম্যাপ',
  'Project timeline': 'প্রকল্পের সময়রেখা', 'Reading journal': 'পড়ার জার্নাল', 'Retrospective': 'পর্যালোচনা', 'Revision ladder': 'পুনরাবৃত্তির ধাপ',
  'SWOT analysis': 'SWOT বিশ্লেষণ', 'Sales funnel': 'বিক্রয় ফানেল', 'Storyboard': 'স্টোরিবোর্ড', 'User flow': 'ব্যবহারকারীর প্রবাহ',
  'User persona': 'ব্যবহারকারীর পরিচিতি', 'Weekly planner': 'সাপ্তাহিক পরিকল্পনা', 'Close sidebar': 'সাইডবার বন্ধ করুন',
  'Ethernet cable': 'ইথারনেট কেবল', 'Ethernet hub': 'ইথারনেট হাব', 'Firewall': 'ফায়ারওয়াল', 'IP phone': 'আইপি ফোন', 'Image frame': 'ছবির ফ্রেম', 'Internet': 'ইন্টারনেট',
  'Iteration cycle': 'পুনরাবৃত্তির চক্র', 'Layer 3 switch': 'লেয়ার ৩ সুইচ', 'Line chart': 'রেখাচিত্র', 'Load balancer': 'লোড ব্যালান্সার', 'Menu bar': 'মেনু বার',
  'Mesh network': 'মেশ নেটওয়ার্ক', 'Message queue': 'মেসেজ কিউ', 'Metric card': 'পরিমাপ কার্ড', 'Microchip': 'মাইক্রোচিপ', 'Milestones': 'মাইলফলক',
  'Mind map branch': 'মাইন্ড ম্যাপের শাখা', 'Mini tracker': 'মিনি ট্র্যাকার', 'Modem': 'মডেম', 'Network storage': 'নেটওয়ার্ক স্টোরেজ', 'PC host': 'পিসি হোস্ট',
  'Parallel paths': 'সমান্তরাল পথ', 'Patch panel': 'প্যাচ প্যানেল', 'Phone frame': 'ফোন ফ্রেম', 'Priority labels': 'অগ্রাধিকার লেবেল', 'Profile card': 'প্রোফাইল কার্ড',
  'Pros & cons': 'সুবিধা ও অসুবিধা', 'Question & answer': 'প্রশ্ন ও উত্তর', 'Quote': 'উদ্ধৃতি', 'Router': 'রাউটার', 'Scatter plot': 'বিচ্ছুরণ চিত্র',
  'Search field': 'অনুসন্ধান ক্ষেত্র', 'Section heading': 'বিভাগের শিরোনাম', 'Secure gateway': 'নিরাপদ গেটওয়ে', 'Server': 'সার্ভার', 'Server rack': 'সার্ভার র‍্যাক',
  'Sign-in form': 'সাইন-ইন ফর্ম', 'Split bar': 'বিভক্ত বার', 'Start & finish': 'শুরু ও শেষ', 'Step chart': 'ধাপের চার্ট', 'Switch': 'সুইচ', 'Taped reminder': 'টেপ লাগানো রিমাইন্ডার',
  'Task card': 'কাজের কার্ড', 'Team branch': 'দলের শাখা', 'Three steps': 'তিনটি ধাপ', 'Venn diagram': 'ভেন ডায়াগ্রাম', 'Video player': 'ভিডিও প্লেয়ার',
  'Voting dots': 'ভোটের ডট', 'WLAN controller': 'WLAN কন্ট্রোলার', 'Wi-Fi router': 'ওয়াই-ফাই রাউটার', 'Wireless': 'ওয়্যারলেস', 'Wireless client': 'ওয়্যারলেস ক্লায়েন্ট',
  '+ drag to pan': '+ টেনে প্যান করুন', 'Scroll to zoom': 'জুম করতে স্ক্রল করুন', 'Blank': 'খালি', 'DoodleNest': 'ডুডলনেস্ট',
  "Today's lesson": 'আজকের পাঠ', 'Travel plan': 'ঘোরার পরিকল্পনা', 'Exam schedule': 'পরীক্ষার রুটিন', 'Monthly budget': 'মাসিক বাজেট', 'Word map': 'শব্দের মানচিত্র', 'Weekly class schedule': 'সাপ্তাহিক ক্লাস রুটিন',
}
const enFromBn = new Map(Object.entries(bn).map(([en, bangla]) => [bangla, en]))
const ignored = 'svg,script,style,textarea,input,select,[contenteditable="true"],.canvas-scene,.page-preview,.lib-paper,.mini-preview,.mini-icons,.wordmark,.book-title,.page-entry .page-name'
function dynamic(value: string, language: Language): string | undefined {
  if (language === 'bn') {
    const rules: Array<[RegExp, (match: RegExpMatchArray) => string]> = [
      [/^(\d+) icons added · Connected in order$/, (m) => `${m[1]}টি আইকন যোগ হয়েছে · ক্রমানুসারে যুক্ত`],
      [/^(\d+) icons added$/, (m) => `${m[1]}টি আইকন যোগ হয়েছে`],
      [/^(\d+) icon added · Double-click to edit its label$/, (m) => `${m[1]}টি আইকন যোগ হয়েছে · নাম সম্পাদনায় ডাবল-ক্লিক`],
      [/^Select all (\d+) icons$/, (m) => `সব ${m[1]}টি আইকন বাছুন`], [/^(\d+) selected$/, (m) => `${m[1]}টি নির্বাচিত`],
      [/^(\d+) icons?$/, (m) => `${m[1]}টি আইকন`], [/^Search (.+)$/, (m) => `খুঁজুন ${m[1]}`],
      [/^Add to canvas: (.+)$/, (m) => `ক্যানভাসে যোগ: ${m[1]}`], [/^Create page: (.+)$/, (m) => `পৃষ্ঠা তৈরি: ${m[1]}`],
      [/^Preview (.+)$/, (m) => `প্রিভিউ: ${m[1]}`], [/^Notebook menu: (.+)$/, (m) => `নোটবুক মেনু: ${m[1]}`],
      [/^Page options: (.+)$/, (m) => `পৃষ্ঠা অপশন: ${m[1]}`], [/^Go to (.+)$/, (m) => `যান: ${m[1]}`], [/^Open (.+)$/, (m) => `খুলুন: ${m[1]}`],
      [/^Select pack: (.+)$/, (m) => `প্যাক বাছুন: ${m[1]}`], [/^Add to favorites: (.+)$/, (m) => `পছন্দে যোগ করুন: ${m[1]}`],
      [/^Remove from favorites: (.+)$/, (m) => `পছন্দ থেকে সরান: ${m[1]}`], [/^(\d+) pages?$/, (m) => `${m[1]}টি পৃষ্ঠা`], [/^(\d+) blocks?$/, (m) => `${m[1]}টি ব্লক`],
    ]
    for (const [pattern, make] of rules) { const match = value.match(pattern); if (match) return make(match) }
    if (value === 'Use a page’s … menu to rename, duplicate, reorder, clear or delete.') return 'পৃষ্ঠা নাম বদলাতে, কপি করতে, সাজাতে বা মুছতে … মেনু ব্যবহার করুন।'
    return undefined
  }
  return enFromBn.get(value)
}
function convert(value: string, language: Language): string {
  const leading = value.match(/^\s*/)?.[0] || '', trailing = value.match(/\s*$/)?.[0] || ''
  const core = value.slice(leading.length, value.length - trailing.length || undefined)
  const translated = language === 'bn' ? (bn[core] ?? dynamic(core, language) ?? core) : (enFromBn.get(core) ?? dynamic(core, language) ?? core)
  return leading + translated + trailing
}
function rejected(node: Node): boolean { return node instanceof Element && node.matches(ignored) }
function rejectedAttributes(node: Node): boolean {
  return node instanceof Element && node.matches('svg,script,style,[contenteditable="true"],.canvas-scene,.page-preview,.lib-paper,.mini-preview,.mini-icons,.wordmark,.book-title,.page-entry .page-name')
}
const attrs = ['aria-label', 'placeholder', 'title', 'data-tip'] as const
function translateText(node: Text, language: Language) {
  if (node.parentElement && rejected(node.parentElement)) return
  const old = node.nodeValue || '', next = convert(old, language)
  if (next !== old) node.nodeValue = next
}
function translateAttributes(el: Element, language: Language) {
  if (rejectedAttributes(el)) return
  for (const attr of attrs) {
    const value = el.getAttribute(attr)
    if (value) { const next = convert(value, language); if (next !== value) el.setAttribute(attr, next) }
  }
}
function localizeNode(node: Node, language: Language) {
  if (node instanceof Text) { translateText(node, language); return }
  if (!(node instanceof Element) || rejectedAttributes(node) || node instanceof SVGElement) return
  translateAttributes(node, language)
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
    acceptNode(text) {
      const parent = text.parentElement
      return parent && (rejected(parent) || parent.closest('svg')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    },
  })
  while (walker.nextNode()) translateText(walker.currentNode as Text, language)
  for (const el of node.querySelectorAll('[aria-label],[placeholder],[title],[data-tip]')) translateAttributes(el, language)
}
export function localize(root: HTMLElement, language: Language) { localizeNode(root, language) }
export function observeLanguage(root: HTMLElement, language: Language) {
  localize(root, language)
  // React already renders the source English strings. Avoid observing the entire
  // board in the default locale; observe dynamic UI only while Bangla is active.
  if (language === 'en') return () => {}
  let pending = 0
  const dirty = new Set<Node>()
  const addDirty = (node: Node) => {
    if (node instanceof Element && (rejectedAttributes(node) || node instanceof SVGElement)) return
    if (node.parentElement && rejected(node.parentElement)) return
    for (let parent = node.parentElement; parent && parent !== root; parent = parent.parentElement) {
      if (dirty.has(parent)) return
    }
    for (const existing of dirty) if (existing instanceof Element && existing.contains(node)) dirty.delete(existing)
    dirty.add(node)
  }
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'attributes') {
        if (!rejectedAttributes(record.target)) addDirty(record.target)
      } else {
        if (rejected(record.target) || (record.target.parentElement && rejected(record.target.parentElement))) continue
        if (record.type === 'characterData') addDirty(record.target)
        else for (const node of record.addedNodes) addDirty(node)
      }
    }
    if (!dirty.size || pending) return
    pending = requestAnimationFrame(() => {
      pending = 0
      for (const node of dirty) localizeNode(node, language)
      dirty.clear()
    })
  })
  observer.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: [...attrs] })
  return () => { observer.disconnect(); if (pending) cancelAnimationFrame(pending); dirty.clear() }
}
export function localized(value: string, language: Language) { return convert(value, language) }
