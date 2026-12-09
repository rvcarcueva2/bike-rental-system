import {CircleCheck, Info, LoaderCircle, OctagonX, TriangleAlert} from "lucide-react";
import {Toaster as Sonner} from "sonner";

// shadcn/ui's Toaster (`npx shadcn add sonner`), adapted for this app: the app is light-only,
// so it skips next-themes, and it uses the app's slate colours instead of shadcn's CSS variables.
// Show toasts with `import {toast} from "sonner"`.
const Toaster = ({...props}) => (
    <Sonner
        theme="light"
        className="toaster group"
        icons={{
            success: <CircleCheck className="size-4 text-emerald-600"/>,
            info: <Info className="size-4"/>,
            warning: <TriangleAlert className="size-4 text-amber-600"/>,
            error: <OctagonX className="size-4 text-red-600"/>,
            loading: <LoaderCircle className="size-4 animate-spin text-slate-500"/>,
        }}
        style={{
            "--normal-bg": "#ffffff",
            "--normal-text": "#0f172a",
            "--normal-border": "#e2e8f0",
            "--border-radius": "0.75rem",
        }}
        toastOptions={{className: "font-geist"}}
        {...props}
    />
);

export {Toaster};
