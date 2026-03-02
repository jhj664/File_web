import mammoth from 'mammoth';

export async function extractTextFromFile(file: File): Promise<string> {
  const fileType = file.type;
  const fileName = file.name.toLowerCase();

  if (fileType === 'application/pdf') {
    return extractTextFromPDF(file);
  }

  if (
    fileType === 'application/msword' ||
    fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    fileName.endsWith('.docx') ||
    fileName.endsWith('.doc')
  ) {
    return extractTextFromWord(file);
  }

  if (fileType === 'text/plain') {
    return extractTextFromTxt(file);
  }

  if (fileType.startsWith('image/')) {
    return `[图片文件: ${file.name}]`;
  }

  if (
    fileType.includes('excel') ||
    fileType.includes('spreadsheet') ||
    fileName.endsWith('.xlsx') ||
    fileName.endsWith('.xls')
  ) {
    return `[Excel 文件: ${file.name}]`;
  }

  if (
    fileType.includes('powerpoint') ||
    fileType.includes('presentation') ||
    fileName.endsWith('.pptx') ||
    fileName.endsWith('.ppt')
  ) {
    return `[PPT 文件: ${file.name}]`;
  }

  return `[不支持的文件类型: ${file.name}]`;
}

async function extractTextFromPDF(file: File): Promise<string> {
  try {
    const pdfjsLib = await import('pdfjs-dist');
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
    
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    
    let fullText = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: unknown) => {
          const textItem = item as { str?: string };
          return textItem.str || '';
        })
        .join(' ');
      fullText += pageText + '\n';
    }
    
    return fullText.trim() || '[PDF 文件无法提取文本内容]';
  } catch (error) {
    console.error('PDF 解析错误:', error);
    return `[PDF 解析失败: ${file.name}]`;
  }
}

async function extractTextFromWord(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value || '[Word 文件无法提取文本内容]';
  } catch (error) {
    console.error('Word 解析错误:', error);
    return `[Word 解析失败: ${file.name}]`;
  }
}

async function extractTextFromTxt(file: File): Promise<string> {
  try {
    const text = await file.text();
    return text;
  } catch (error) {
    console.error('文本文件解析错误:', error);
    return `[文本文件解析失败: ${file.name}]`;
  }
}

export function isTextExtractable(fileType: string, fileName: string): boolean {
  const supportedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
  ];

  const supportedExtensions = ['.pdf', '.doc', '.docx', '.txt'];

  if (supportedTypes.includes(fileType)) {
    return true;
  }

  const lowerName = fileName.toLowerCase();
  return supportedExtensions.some(ext => lowerName.endsWith(ext));
}
