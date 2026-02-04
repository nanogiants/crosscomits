import { FileExtension, MimeType } from '../enums/files';

export const blobToBase64 = (blob: Blob) => {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onload = () => (reader.result ? resolve(reader.result.toString()) : reject());
    reader.onerror = error => reject(error);
  });
};

export const base64ToFile = async (base64: string, filename: string) => {
  const res: Response = await fetch(base64);
  const blob: Blob = await res.blob();
  return new File([blob], `${filename}.${FileExtension.PNG}`, { type: MimeType.PNG });
};
