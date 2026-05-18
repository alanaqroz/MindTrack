package com.example.demo.service;

import com.example.demo.model.Note;
import com.example.demo.model.Subject;
import com.example.demo.repository.NoteRepository;
import com.example.demo.repository.SubjectRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NoteService {

    private final NoteRepository repository;
    private final SubjectRepository subjectRepository;

    public NoteService(NoteRepository repository, SubjectRepository subjectRepository) {
        this.repository = repository;
        this.subjectRepository = subjectRepository;
    }

    public List<Note> findBySubject(Long subjectId) {
        return repository.findBySubjectIdOrderByCreatedAtDesc(subjectId);
    }

    public Note create(Note note) {
        if (note.getSubject() != null && note.getSubject().getId() != null) {
            Subject subject = subjectRepository.findById(note.getSubject().getId())
                    .orElseThrow(() -> new RuntimeException("Matéria não encontrada"));
            note.setSubject(subject);
        }
        return repository.save(note);
    }

    public void delete(Long id) {
        repository.deleteById(id);
    }
}
