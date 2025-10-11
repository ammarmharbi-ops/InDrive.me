import { ChangeEvent } from "react";
import { useTranslation } from "react-i18next";

interface UploadCardProps {
  title: string;
  description: string;
  onUpload: (file: File) => void;
  accept?: string;
}

const UploadCard = ({ title, description, onUpload, accept }: UploadCardProps) => {
  const { t } = useTranslation();

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onUpload(file);
    }
  };

  return (
    <label className="flex cursor-pointer flex-col gap-3 rounded-2xl border border-dashed border-white/20 bg-card p-6 text-primary transition hover:border-accent">
      <div>
        <p className="text-lg font-semibold">{title}</p>
        <p className="text-sm text-primary/70">{description}</p>
      </div>
      <div className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 text-sm text-primary/80">
        <span>{t("common.uploadPrompt")}</span>
        <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-gray-900">{t("common.browse")}</span>
      </div>
      <input type="file" accept={accept} onChange={handleFileChange} className="hidden" />
    </label>
  );
};

export default UploadCard;
