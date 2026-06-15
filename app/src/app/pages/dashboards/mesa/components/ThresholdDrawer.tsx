// Drawer lateral derecho (slide + fade) para configurar los umbrales de los KPIs.
// Patrón Headless UI Dialog + TransitionChild (igual que components/template/RightSidebar).

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogPanel,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import { Cog6ToothIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { toast } from "sonner";

import { Button, Input, ScrollShadow } from "@/components/ui";
import { DEFAULT_THRESHOLDS } from "../thresholds";
import type { KpiKey, ThresholdGroup, ThresholdMap } from "../thresholds";

const ORDER: KpiKey[] = [
  "slaResolucion",
  "tiempoRespuesta",
  "fcr",
  "precisionDiagnostico",
  "slaRespuesta",
  "reruteoLateral",
  "backlog",
  "mttr",
  "escalamientosPct",
];

const GROUPS: ThresholdGroup[] = [
  "Principales",
  "Proxies de calidad",
  "Capacidad operativa",
];

interface ThresholdDrawerProps {
  isOpen: boolean;
  close: () => void;
  thresholds: ThresholdMap;
  onSave: (t: ThresholdMap) => void;
  onReset: () => void;
}

export function ThresholdDrawer({
  isOpen,
  close,
  thresholds,
  onSave,
  onReset,
}: ThresholdDrawerProps) {
  const [draft, setDraft] = useState<ThresholdMap>(thresholds);

  // Sincroniza el borrador con los umbrales vigentes cada vez que se abre.
  useEffect(() => {
    if (isOpen) setDraft(thresholds);
  }, [isOpen, thresholds]);

  const setField = (k: KpiKey, field: "target" | "critical", value: number) =>
    setDraft((d) => ({ ...d, [k]: { ...d[k], [field]: value } }));

  const handleSave = () => {
    onSave(draft);
    toast.success("Umbrales guardados");
    close();
  };

  const handleReset = () => {
    setDraft(DEFAULT_THRESHOLDS);
    onReset();
    toast.success("Umbrales restablecidos");
  };

  return (
    <Transition show={isOpen}>
      <Dialog open onClose={close} static autoFocus>
        <TransitionChild
          as="div"
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
          className="fixed inset-0 z-100 bg-gray-900/50 backdrop-blur-sm transition-opacity dark:bg-black/40"
        />

        <TransitionChild
          as={DialogPanel}
          enter="ease-out transform-gpu transition-transform duration-300"
          enterFrom="translate-x-full"
          enterTo="translate-x-0"
          leave="ease-in transform-gpu transition-transform duration-200"
          leaveFrom="translate-x-0"
          leaveTo="translate-x-full"
          className="shadow-soft dark:bg-dark-750 fixed inset-y-0 right-0 z-101 flex w-screen max-w-md transform-gpu flex-col bg-white transition-transform duration-300 sm:inset-y-2 sm:mx-2 sm:rounded-xl"
        >
          {/* Header */}
          <div className="dark:border-dark-600 flex items-center justify-between border-b border-gray-150 px-4 py-3">
            <div className="flex items-center gap-2">
              <Cog6ToothIcon className="text-primary-600 dark:text-primary-400 size-5" />
              <h3 className="font-medium text-gray-800 dark:text-dark-100">
                Umbrales de KPIs
              </h3>
            </div>
            <Button
              isIcon
              variant="flat"
              className="size-8 rounded-full"
              onClick={close}
              aria-label="Cerrar"
            >
              <XMarkIcon className="size-5" />
            </Button>
          </div>

          <ScrollShadow className="grow overflow-y-auto px-4 py-4">
            <div className="dark:bg-dark-700 dark:text-dark-300 text-xs-plus mb-4 rounded-lg bg-gray-50 p-3 text-gray-500">
              Define el <strong className="text-success">objetivo</strong> (verde)
              y el <strong className="text-error">crítico</strong> (rojo) de cada
              KPI. Entre ambos, el valor se muestra en{" "}
              <strong className="text-warning">amarillo</strong>.
            </div>

            {GROUPS.map((group) => (
              <div key={group} className="mb-5">
                <p className="text-tiny dark:text-dark-300 mb-2 font-semibold tracking-wider text-gray-400 uppercase">
                  {group}
                </p>
                <div className="space-y-3">
                  {ORDER.filter((k) => draft[k].group === group).map((k) => (
                    <div
                      key={k}
                      className="dark:border-dark-600 rounded-lg border border-gray-150 p-3"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700 dark:text-dark-100">
                          {draft[k].label}
                        </span>
                        <span className="text-tiny text-gray-400 dark:text-dark-300">
                          {draft[k].direction === "higher"
                            ? "mayor es mejor"
                            : "menor es mejor"}
                          {draft[k].unit === "%" ? " · %" : ""}
                          {draft[k].unit === "h" ? " · h" : ""}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <Input
                          type="number"
                          label="Objetivo (verde)"
                          value={draft[k].target}
                          onChange={(e) =>
                            setField(k, "target", Number(e.target.value))
                          }
                        />
                        <Input
                          type="number"
                          label="Crítico (rojo)"
                          value={draft[k].critical}
                          onChange={(e) =>
                            setField(k, "critical", Number(e.target.value))
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </ScrollShadow>

          {/* Footer */}
          <div className="dark:border-dark-600 flex gap-2 border-t border-gray-150 px-4 py-3">
            <Button variant="flat" className="flex-1" onClick={handleReset}>
              Restablecer
            </Button>
            <Button color="primary" className="flex-1" onClick={handleSave}>
              Guardar
            </Button>
          </div>
        </TransitionChild>
      </Dialog>
    </Transition>
  );
}
