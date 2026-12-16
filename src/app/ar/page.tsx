import type { Metadata } from "next";
import { arMessages } from "@/i18n/ar";
import { CoachWorkspace } from "@/components/coach/CoachWorkspace";

export const metadata: Metadata = {
  title: "ميزان — مدرّب التعبير الكتابي بالإنجليزية للثانوي والباكالوريا",
  description:
    "تقييم وتصحيح فوري للتعبير الكتابي بالإنجليزية وفق سلم التصحيح الرسمي للطور الثانوي والباكالوريا في الجزائر مع شرح بالدارجة.",
};

export default function ArabicHomePage() {
  return <CoachWorkspace locale="ar" messages={arMessages} />;
}
