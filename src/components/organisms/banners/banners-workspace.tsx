"use client";

import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  BanIcon,
  CheckCircleIcon,
  ImageIcon,
  PlusIcon,
  RefreshIcon,
  SparklesIcon,
  TrashIcon,
  UploadIcon,
  XIcon,
} from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import { Select } from "@/components/atoms/select";
import { KpiCard } from "@/components/molecules/kpi-card";
import { Pagination } from "@/components/molecules/pagination";
import { StateCard } from "@/components/molecules/state-card";
import { useBannersWorkspace } from "@/hooks/banners/use-banners-workspace";

function formatWindow(startsAt: string | null, endsAt: string | null): string {
  if (!startsAt && !endsAt) {
    return "Vigencia continua";
  }

  const fmt = new Intl.DateTimeFormat("es-EC", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  const start = startsAt ? fmt.format(new Date(startsAt)) : "Ahora";
  const end = endsAt ? fmt.format(new Date(endsAt)) : "Sin límite";
  return `${start} → ${end}`;
}

export function BannersWorkspace() {
  const {
    isSuperAdmin,
    canWriteCatalog,
    tenants,
    selectedTenantId,
    setSelectedTenantId,
    activeOnly,
    setActiveOnly,
    items,
    loading,
    error,
    page,
    totalPages,
    stats,
    formOpen,
    editingBannerId,
    openCreateForm,
    openEditForm,
    closeForm,
    title,
    setTitle,
    imageUrl,
    setImageUrl,
    linkUrl,
    setLinkUrl,
    startsAt,
    setStartsAt,
    endsAt,
    setEndsAt,
    position,
    setPosition,
    isActive,
    setIsActive,
    uploadingImage,
    handleUploadBannerImage,
    saving,
    handleSubmitForm,
    busyBannerId,
    handleToggleBannerActive,
    handleDeleteBanner,
    refresh,
    goToPreviousPage,
    goToNextPage,
  } = useBannersWorkspace();

  return (
    <section className="min-w-0 space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl text-foreground sm:text-3xl lg:text-4xl">
            Banners Promocionales
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
            Administra los banners de portada de tu tienda, controla su orden de
            aparición y programa fechas de inicio y fin para campañas.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {isSuperAdmin ? (
            <Select
              tone="default"
              controlSize="sm"
              aria-label="Filtrar banners por empresa"
              value={selectedTenantId}
              onChange={(event) => setSelectedTenantId(event.target.value)}
              className="w-full sm:w-52"
            >
              <option value="">Todas las empresas</option>
              {tenants.map((tenant) => (
                <option key={tenant.id} value={tenant.id}>
                  {tenant.name} ({tenant.slug})
                </option>
              ))}
            </Select>
          ) : null}

          <Button
            variant="outline"
            size="sm"
            onClick={refresh}
            disabled={loading}
          >
            <RefreshIcon className="h-3.5 w-3.5" />
            Actualizar
          </Button>

          {canWriteCatalog ? (
            <Button
              variant={formOpen ? "secondary" : "primary"}
              size="sm"
              onClick={formOpen ? closeForm : openCreateForm}
              aria-expanded={formOpen}
            >
              {formOpen ? (
                <>
                  <XIcon className="h-3.5 w-3.5" />
                  Cerrar formulario
                </>
              ) : (
                <>
                  <PlusIcon className="h-3.5 w-3.5" />
                  Nuevo banner
                </>
              )}
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard
          label="Total banners"
          value={stats.total}
          tone="primary"
          icon={<ImageIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Visibles ahora"
          value={stats.currentlyActiveCount}
          tone="success"
          icon={<CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Programados"
          value={stats.scheduledCount}
          tone="accent"
          icon={<SparklesIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Pausados"
          value={stats.inactiveCount}
          tone="primary"
          icon={<BanIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
      </div>

      {formOpen && canWriteCatalog ? (
        <Card tone="primary" padding="md">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3">
            <div>
              <h2 className="font-display text-xl text-foreground sm:text-2xl">
                {editingBannerId
                  ? "Editar banner promocional"
                  : "Crear banner promocional"}
              </h2>
              <p className="text-xs text-muted">
                Sube una imagen o pega una URL directa y define su posición de
                carrusel.
              </p>
            </div>
            <Badge variant="primary" size="sm">
              {editingBannerId ? "Edición" : "Nuevo banner"}
            </Badge>
          </div>

          <form
            onSubmit={handleSubmitForm}
            className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <div>
              <Label htmlFor="banner-title">Título del banner</Label>
              <Input
                id="banner-title"
                placeholder="Cyber Week · Hasta 30% OFF"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="banner-image-url">URL de imagen</Label>
              <div className="mt-1.5 flex gap-2">
                <Input
                  id="banner-image-url"
                  placeholder="https://cdn.tienda.com/banner.webp"
                  value={imageUrl}
                  onChange={(event) => setImageUrl(event.target.value)}
                />
                <label className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 rounded-ui border border-line bg-surface px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary-line hover:bg-primary-soft/40">
                  <UploadIcon className="h-3.5 w-3.5" />
                  <span>{uploadingImage ? "…" : "Subir"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    disabled={uploadingImage}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) {
                        void handleUploadBannerImage(file);
                      }
                      event.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>

            <div>
              <Label htmlFor="banner-link-url">Enlace destino (opcional)</Label>
              <Input
                id="banner-link-url"
                placeholder="/ofertas o https://..."
                value={linkUrl}
                onChange={(event) => setLinkUrl(event.target.value)}
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="banner-starts-at">Inicio vigencia</Label>
              <Input
                id="banner-starts-at"
                type="datetime-local"
                value={startsAt}
                onChange={(event) => setStartsAt(event.target.value)}
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="banner-ends-at">Fin vigencia</Label>
              <Input
                id="banner-ends-at"
                type="datetime-local"
                value={endsAt}
                onChange={(event) => setEndsAt(event.target.value)}
                className="mt-1.5"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="banner-position">Posición</Label>
                <Input
                  id="banner-position"
                  type="number"
                  min={0}
                  value={position}
                  onChange={(event) => setPosition(event.target.value)}
                  className="mt-1.5"
                />
              </div>
              <div className="flex items-end pb-1">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(event) => setIsActive(event.target.checked)}
                    className="h-4 w-4 accent-primary"
                  />
                  Activo
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-line pt-4 sm:col-span-2 lg:col-span-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={closeForm}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={saving || uploadingImage}
              >
                {saving
                  ? "Guardando…"
                  : editingBannerId
                    ? "Guardar cambios"
                    : "Crear banner"}
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <Card padding="sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold text-muted">
            Ordenados por posición de aparición en vitrina
          </p>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
            <input
              type="checkbox"
              checked={activeOnly}
              onChange={(event) => setActiveOnly(event.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            Solo vigentes ahora (`activeOnly`)
          </label>
        </div>
      </Card>

      {error ? (
        <StateCard
          tone="danger"
          title="Error cargando banners"
          message={error}
          role="alert"
        />
      ) : loading ? (
        <StateCard
          tone="primary"
          title="Cargando banners"
          message="Obteniendo los banners promocionales de tu tienda…"
        />
      ) : items.length === 0 ? (
        <StateCard
          tone="default"
          title="Sin banners configurados"
          message="Crea tu primer banner promocional para destacar campañas en la tienda."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((banner) => (
            <Card
              key={banner.id}
              padding="none"
              className="flex flex-col overflow-hidden"
            >
              <div className="relative aspect-[16/8] w-full overflow-hidden border-b border-line bg-primary-soft/30">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={banner.imageUrl}
                  alt={banner.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                  <Badge
                    variant={
                      banner.currentlyActive
                        ? "success"
                        : banner.isActive
                          ? "accent"
                          : "neutral"
                    }
                    size="sm"
                  >
                    {banner.currentlyActive
                      ? "Visible ahora"
                      : banner.isActive
                        ? "Programado"
                        : "Pausado"}
                  </Badge>
                  <Badge variant="primary" size="sm">
                    Pos. #{banner.position}
                  </Badge>
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-2 p-4">
                <h3 className="truncate text-sm font-bold text-foreground">
                  {banner.title}
                </h3>
                <p className="text-xs text-muted">
                  {formatWindow(banner.startsAt, banner.endsAt)}
                </p>
                {banner.linkUrl ? (
                  <p className="truncate font-mono text-[11px] text-primary-strong">
                    → {banner.linkUrl}
                  </p>
                ) : null}

                {canWriteCatalog ? (
                  <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-line pt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditForm(banner)}
                    >
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busyBannerId === banner.id}
                      onClick={() => handleToggleBannerActive(banner)}
                    >
                      {banner.isActive ? "Pausar" : "Activar"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Eliminar banner ${banner.title}`}
                      disabled={busyBannerId === banner.id}
                      onClick={() => handleDeleteBanner(banner)}
                      className="ml-auto text-danger hover:bg-danger/10 hover:text-danger"
                    >
                      <TrashIcon className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <Pagination
          page={page}
          totalPages={totalPages}
          onPrevious={goToPreviousPage}
          onNext={goToNextPage}
        />
      ) : null}
    </section>
  );
}
