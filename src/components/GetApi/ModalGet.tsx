'use client';
import React, { useEffect, useState } from "react";
import { apiGet } from "@/services/api/apiGet";
import 'bootstrap/dist/css/bootstrap.min.css';

interface SelectModalProps<T> {
  title: string;
  url: string;
  onSelect: (item: T) => void;
  onClose: () => void;
  displayField: (item: T) => string;
}

export default function SelectModal<T>({
  title,
  url,
  onSelect,
  onClose,
  displayField
}: SelectModalProps<T>): React.JSX.Element {

  const [items, setItems] = useState<T[]>([]);

  useEffect(() => {
    apiGet<{ results: T[] }>(url).then((data) => {
      if (data?.results) {
        setItems(data.results);
      }
    });
  }, [url]);

  return (
    <div className="modal show fade" style={{ display: "block" }} tabIndex={-1}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          
          <div className="modal-header">
            <h5 className="modal-title">{title}</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            <ul className="list-group">
              {items.map((item: T, index) => (
                <li
                  key={index}
                  className="list-group-item list-group-item-action"
                  style={{ cursor: "pointer" }}
                  onClick={() => onSelect(item)}
                >
                  {displayField(item)}
                </li>
              ))}
            </ul>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Fechar
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
