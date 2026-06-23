import React from "react";

export default function PageHeader({
  breadcrumb,
  title,
  actions,
}: {
  breadcrumb?: string;
  title: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="page-header">
      <div className="ph-titles">
        {breadcrumb && <div className="ph-breadcrumb">{breadcrumb}</div>}
        <div className="ph-title">{title}</div>
      </div>
      {actions && <div className="ph-actions">{actions}</div>}
    </header>
  );
}
