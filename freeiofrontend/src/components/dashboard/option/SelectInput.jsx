import { useEffect, useId, useRef, useState } from "react";

export default function SelectInput({
  label,
  defaultSelect,
  data = [],
  handler,
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const buttonId = useId();
  const menuId = useId();

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  useEffect(() => {
    if (!open) return;

    const onDocMouseDown = (e) => {
      if (!rootRef.current) return;
      if (rootRef.current.contains(e.target)) return;
      setOpen(false);
    };

    document.addEventListener("mousedown", onDocMouseDown);
    return () => document.removeEventListener("mousedown", onDocMouseDown);
  }, [open]);

  const onToggle = () => {
    if (disabled) return;
    setOpen((v) => !v);
  };

  const onPick = (item) => {
    handler?.(item.option, item.value);
    setOpen(false);
  };

  return (
    <>
      <div className="form-style1">
        <label className="heading-color ff-heading fw500 mb10">{label}</label>
        <div className="bootselect-multiselect">
          <div
            ref={rootRef}
            className={`dropdown bootstrap-select${open ? " show" : ""}`}
          >
            <button
              id={buttonId}
              type="button"
              className="btn dropdown-toggle btn-light"
              aria-haspopup="listbox"
              aria-expanded={open}
              aria-controls={menuId}
              disabled={disabled}
              onClick={onToggle}
            >
              <div className="filter-option">
                <div className="filter-option-inner">
                  <div className="filter-option-inner-inner">
                    {defaultSelect?.option ?? "Select"}
                  </div>
                </div>
              </div>
            </button>

            <div
              id={menuId}
              className={`dropdown-menu${open ? " show" : ""}`}
              role="listbox"
              aria-labelledby={buttonId}
            >
              <div
                className="inner show"
                style={{
                  maxHeight: "300px",
                  overflowX: "auto",
                }}
              >
                <ul className="dropdown-menu inner show">
                  {data?.map((item, i) => {
                    const isSelected =
                      defaultSelect?.value !== null &&
                      item.value === defaultSelect?.value;

                    return (
                      <li key={i} className="selected active">
                        <button
                          type="button"
                          onClick={() => onPick(item)}
                          className={`dropdown-item${isSelected ? " active selected" : ""}`}
                        >
                          <span className="text">{item.option}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
