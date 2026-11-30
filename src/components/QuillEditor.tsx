import React, { useEffect, useRef } from 'react';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';

interface QuillEditorProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export const QuillEditor: React.FC<QuillEditorProps> = ({ value, onChange, className }) => {
  const quillRef = useRef<HTMLDivElement>(null);
  const quillInstance = useRef<Quill | null>(null);
  const onChangeRef = useRef(onChange);

  // Update the ref whenever onChange changes
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (quillRef.current && !quillInstance.current) {
      quillInstance.current = new Quill(quillRef.current, {
        theme: 'snow',
        modules: {
          toolbar: [
            [{ 'header': [1, 2, false] }],
            ['bold', 'italic', 'underline', 'strike', 'blockquote'],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }, { 'indent': '-1' }, { 'indent': '+1' }],
            ['link', 'image'],
            ['clean']
          ],
        },
      });

      quillInstance.current.on('text-change', () => {
        const html = quillInstance.current?.root.innerHTML || '';
        if (html !== value) {
          onChangeRef.current(html);
        }
      });
    }
  }, []); // Only run once on mount

  // Sync value from props to editor
  useEffect(() => {
    if (quillInstance.current && value !== quillInstance.current.root.innerHTML) {
      const selection = quillInstance.current.getSelection();
      quillInstance.current.root.innerHTML = value;
      if (selection) {
        quillInstance.current.setSelection(selection);
      }
    }
  }, [value]);

  return <div ref={quillRef} className={className} />;
};
