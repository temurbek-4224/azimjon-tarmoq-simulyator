function ProjectControls({
  onExportJson,
  onExportPdf,
  onImportJson,
  onLoadProject,
  onSaveProject,
  statusMessage,
}) {
  const handleImport = (event) => {
    const file = event.target.files?.[0]

    if (file) {
      onImportJson(file)
    }

    event.target.value = ''
  }

  return (
    <section className="project-controls">
      <div>
        <strong>Loyiha</strong>
        <span>Topologiyani saqlash va ko‘chirish</span>
      </div>
      <p className="project-helper">JSON eksport — loyihani keyin qayta yuklash uchun</p>
      <p className="project-helper">PDF hisobot — topshirish yoki ko‘rsatish uchun</p>

      <div className="project-button-grid">
        <button className="secondary-button" type="button" onClick={onSaveProject}>
          Saqlash
        </button>
        <button className="secondary-button" type="button" onClick={onLoadProject}>
          Yuklash
        </button>
        <button className="secondary-button" type="button" onClick={onExportJson}>
          JSON eksport
        </button>
        <button className="secondary-button" type="button" onClick={onExportPdf}>
          PDF hisobot
        </button>
        <label className="secondary-button import-button">
          JSON import
          <input type="file" accept="application/json,.json" onChange={handleImport} />
        </label>
      </div>

      {statusMessage && <p className="project-status">{statusMessage}</p>}
    </section>
  )
}

export default ProjectControls
