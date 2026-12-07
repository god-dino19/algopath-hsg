# Quy chuẩn chung dự án HSG-Tin-Hub

Tài liệu này định nghĩa các hợp đồng (contracts), cấu trúc dữ liệu và quy ước giao diện thống nhất cho toàn bộ các agent phát triển dự án **HSG-Tin-Hub**.

## 1. Trạng thái bài học (Lesson Status)
Giá trị hợp lệ duy nhất cho trạng thái của mỗi bài học:
```ts
'not_started' | 'in_progress' | 'completed'
```

## 2. Hook `useProgress()` (`src/hooks/useProgress.js`)
Hook quản lý tiến độ học tập, ghi chú và nhật ký lỗi sai. Giá trị trả về bắt buộc gồm:
```js
{
  progressMap,      // Record<lessonId, 'not_started' | 'in_progress' | 'completed'>
  notesMap,         // Record<lessonId, string>
  mistakes,         // Array<MistakeItem>
  streak,           // number (số ngày học liên tiếp)
  todayCount,       // number (số bài hoàn thành/cập nhật trong ngày)
  setStatus(lessonId, status),
  saveNote(lessonId, text),
  addMistake(item),
  deleteMistake(id),
  exportData(),
  importData(file),
  resetData()
}
```

## 3. Props của các Component / Page chính
- **`LessonView`**:
  ```ts
  {
    lessonId,
    onBack,
    status,
    onChangeStatus,
    note,
    onSaveNote,
    onAddMistake
  }
  ```
- **`MistakeLog`**:
  ```ts
  {
    mistakes,
    onAddMistake,
    onDeleteMistake
  }
  ```

## 4. Visualizers (`src/components/visualizers/index.js`)
Tất cả các visualizer tương tác được export tập trung từ `src/components/visualizers/index.js`:
```js
export {
  PrefixSumVisualizer,
  BinarySearchVisualizer,
  TwoPointersVisualizer,
}
```

## 5. Cấu trúc JSON bài học (`src/data/lessons/${id}.json`)
Mỗi bài học được lưu tại `src/data/lessons/${id}.json` với đầy đủ các trường sau:
```json
{
  "id": "0-1",
  "title": "Tên bài học",
  "stage": 0,
  "visualizerType": "PrefixSumVisualizer | BinarySearchVisualizer | TwoPointersVisualizer | null",
  "analogy": "Liên hệ trực quan đời thực...",
  "theory": "Nội dung lý thuyết chi tiết...",
  "mermaidCode": "flowchart TD\n  A --> B",
  "codeExample": {
    "code": "// C++ code",
    "traceTable": []
  },
  "comparison": {
    "bruteCode": "// Code vét cạn",
    "optimalCode": "// Code tối ưu",
    "explanation": "Giải thích sự khác biệt về độ phức tạp"
  },
  "sampleProblem": {
    "statement": "Đề bài mẫu...",
    "analysis": "Phân tích hướng giải...",
    "solutionCode": "// Code lời giải chuẩn"
  },
  "themisQuiz": [
    {
      "question": "Câu hỏi trắc nghiệm...",
      "options": ["A", "B", "C", "D"],
      "correctIndex": 0,
      "explanation": "Giải thích đáp án đúng..."
    }
  ],
  "practiceLinks": [
    {
      "title": "Tên bài tập",
      "platform": "VNOJ | Codeforces | CSES | LQDOJ",
      "url": "https://..."
    }
  ]
}
```

## 6. Quy chuẩn giao diện (UI/UX)
- **Fonts**: `'Be Vietnam Pro'` (sans), `'JetBrains Mono'` (mono).
- **Background**: Nền sáng dot-grid `#F8FAFC`.
- **Cards**: Bo góc `16px`, viền `1.5px` (`#E2E8F0` hoặc `#1E293B`).
