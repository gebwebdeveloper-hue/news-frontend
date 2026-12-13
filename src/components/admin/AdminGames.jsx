import { useEffect, useState } from 'react';
import './AdminGames.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const GAME_META = [
  { key: 'xo', label: 'X & O (Tic-Tac-Toe)', desc: 'Classic 3×3 game vs Computer or 2 Players' },
  { key: 'dots', label: 'Dots & Boxes', desc: '2-Player strategy game (Same Device or Online)' },
  { key: 'crossword', label: 'Bangla Crossword', desc: 'Interactive Bengali word grid puzzle' },
  { key: 'sudoku', label: 'Sudoku (9×9)', desc: 'Number logic puzzle with hints' },
  { key: 'quiz', label: 'Literature Quiz', desc: 'Bilingual multiple-choice quiz' },
];

function createEmptyQuestion() {
  return {
    id: `q_${Date.now()}`,
    stage: 1,
    en: { q: '', options: ['', '', '', ''], answer: 0 },
    bn: { q: '', options: ['', '', '', ''], answer: 0 },
  };
}

export default function AdminGames({ adminToken }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ message: '', error: '' });

  const [enabledGames, setEnabledGames] = useState({
    xo: true,
    dots: true,
    crossword: true,
    sudoku: true,
    quiz: true,
  });
  const [questions, setQuestions] = useState([]);
  const [viewLang, setViewLang] = useState('en');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(-1);
  const [editingAiIndex, setEditingAiIndex] = useState(-1);
  const [draft, setDraft] = useState(createEmptyQuestion);
  const [modalLang, setModalLang] = useState('en');
  const [modalError, setModalError] = useState('');

  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiStage, setAiStage] = useState(2);
  const [aiCount, setAiCount] = useState(5);
  const [aiTopic, setAiTopic] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiResults, setAiResults] = useState([]);
  const [aiPreviewLang, setAiPreviewLang] = useState('en');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/games`, { cache: 'no-store' });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to load games settings');
        if (!cancelled) {
          setEnabledGames(
            json.enabledGames || { xo: true, crossword: true, sudoku: true, quiz: true }
          );
          setQuestions(Array.isArray(json.quizQuestions) ? json.quizQuestions : []);
        }
      } catch (err) {
        if (!cancelled) {
          setStatus({ message: '', error: err.message });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!status.message) return;
    const timer = setTimeout(() => {
      setStatus((prev) => ({ ...prev, message: '' }));
    }, 5000);
    return () => clearTimeout(timer);
  }, [status.message]);

  const persistGames = async (nextEnabled, nextQuestions, successMsg) => {
    setSaving(true);
    setStatus({ message: '', error: '' });
    try {
      const res = await fetch(`${API_BASE}/api/games/admin`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          enabledGames: nextEnabled,
          quizQuestions: nextQuestions,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save games settings');

      setEnabledGames(json.enabledGames || nextEnabled);
      setQuestions(json.quizQuestions || nextQuestions);
      setStatus({ message: successMsg || json.message || 'Games updated successfully.', error: '' });
    } catch (err) {
      setStatus({ message: '', error: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleGame = (key) => {
    const next = { ...enabledGames, [key]: enabledGames[key] === false };
    setEnabledGames(next);
    persistGames(next, questions, 'Games visibility updated.');
  };

  const openAddModal = () => {
    setEditingIndex(-1);
    setEditingAiIndex(-1);
    setDraft(createEmptyQuestion());
    setModalLang('en');
    setModalError('');
    setModalOpen(true);
  };

  const openEditModal = (idx) => {
    const item = questions[idx];
    setEditingIndex(idx);
    setEditingAiIndex(-1);
    setDraft({
      id: item.id || `q_${idx}`,
      stage: Number(item.stage) || 1,
      en: {
        q: item.en?.q || '',
        options: [0, 1, 2, 3].map((i) => item.en?.options?.[i] || ''),
        answer: Number(item.en?.answer ?? 0),
      },
      bn: {
        q: item.bn?.q || '',
        options: [0, 1, 2, 3].map((i) => item.bn?.options?.[i] || ''),
        answer: Number(item.bn?.answer ?? 0),
      },
    });
    setModalLang(viewLang);
    setModalError('');
    setModalOpen(true);
  };

  const openEditAiModal = (idx) => {
    const item = aiResults[idx];
    if (!item) return;
    setEditingIndex(-1);
    setEditingAiIndex(idx);
    setDraft({
      id: item.id || `q_ai_${idx}`,
      stage: Number(item.stage) || aiStage,
      en: {
        q: item.en?.q || '',
        options: [0, 1, 2, 3].map((i) => item.en?.options?.[i] || ''),
        answer: Number(item.en?.answer ?? 0),
      },
      bn: {
        q: item.bn?.q || '',
        options: [0, 1, 2, 3].map((i) => item.bn?.options?.[i] || ''),
        answer: Number(item.bn?.answer ?? 0),
      },
    });
    setModalLang(aiPreviewLang);
    setModalError('');
    setModalOpen(true);
  };

  const openAiGenerator = () => {
    setAiError('');
    setAiResults([]);
    setAiPreviewLang(viewLang);
    setAiModalOpen(true);
  };

  const handleGenerateWithAi = async (e) => {
    e.preventDefault();
    setAiLoading(true);
    setAiError('');
    try {
      const res = await fetch(`${API_BASE}/api/games/admin/generate-quiz`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          stage: aiStage,
          count: aiCount,
          topic: aiTopic,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to generate questions');
      setAiResults(Array.isArray(json.questions) ? json.questions : []);
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleRemoveAiResult = (idx) => {
    setAiResults((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveAiResults = async () => {
    if (aiResults.length === 0) return;
    const nextQuestions = [...questions, ...aiResults];
    setQuestions(nextQuestions);
    setAiModalOpen(false);
    setAiResults([]);
    await persistGames(
      enabledGames,
      nextQuestions,
      `Added ${aiResults.length} AI-generated question${aiResults.length > 1 ? 's' : ''} to Stage ${aiStage}.`
    );
  };

  const updateDraftField = (field, value) => {
    setDraft((prev) => ({
      ...prev,
      [modalLang]: {
        ...prev[modalLang],
        [field]: value,
      },
    }));
  };

  const updateDraftOption = (optIdx, value) => {
    setDraft((prev) => {
      const nextOpts = [...prev[modalLang].options];
      nextOpts[optIdx] = value;
      return {
        ...prev,
        [modalLang]: {
          ...prev[modalLang],
          options: nextOpts,
        },
      };
    });
  };

  const handleSaveQuestion = (e) => {
    e.preventDefault();
    const enValid = draft.en.q.trim() && draft.en.options.every((o) => o.trim());
    const bnValid = draft.bn.q.trim() && draft.bn.options.every((o) => o.trim());
    if (!enValid && !bnValid) {
      setModalError('Please fill in the question and all 4 options in at least one language.');
      return;
    }

    const normalized = {
      ...draft,
      stage: Number(draft.stage) || 1,
      en: enValid
        ? draft.en
        : {
            q: draft.bn.q,
            options: [...draft.bn.options],
            answer: draft.bn.answer,
          },
      bn: bnValid
        ? draft.bn
        : {
            q: draft.en.q,
            options: [...draft.en.options],
            answer: draft.en.answer,
          },
    };

    if (editingAiIndex >= 0) {
      setAiResults((prev) => prev.map((q, i) => (i === editingAiIndex ? normalized : q)));
      setEditingAiIndex(-1);
      setModalOpen(false);
      return;
    }

    const nextQuestions =
      editingIndex >= 0
        ? questions.map((q, i) => (i === editingIndex ? normalized : q))
        : [...questions, normalized];

    setQuestions(nextQuestions);
    setModalOpen(false);
    persistGames(
      enabledGames,
      nextQuestions,
      editingIndex >= 0 ? 'Question updated and saved.' : 'New question added and saved.'
    );
  };

  const handleDeleteQuestion = (idx) => {
    if (!window.confirm(`Delete Question ${idx + 1}?`)) return;
    const nextQuestions = questions.filter((_, i) => i !== idx);
    setQuestions(nextQuestions);
    persistGames(enabledGames, nextQuestions, 'Question deleted.');
  };

  if (loading) {
    return (
      <div className="ld-adm-card">
        <p className="ld-adm-empty">Loading Games settings...</p>
      </div>
    );
  }

  return (
    <div className="ld-adm-games">
      <div className="ld-adm-card">
        <div className="ld-adm-card-head ld-adm-games-head">
          <div>
            <h3>Active Games</h3>
            <p className="ld-adm-card-sub">
              Choose which games are visible to readers on the Play Games page.
            </p>
          </div>
          <button
            type="button"
            className="ld-adm-btn-primary"
            disabled={saving}
            onClick={() => persistGames(enabledGames, questions, 'Games settings saved.')}
          >
            {saving && <span className="ld-adm-spinner" aria-hidden="true" />}
            <span>{saving ? 'Saving...' : 'Save Games Settings'}</span>
          </button>
        </div>

        <div className="ld-adm-games-toggles">
          {GAME_META.map((game) => {
            const active = enabledGames[game.key] !== false;
            return (
              <label key={game.key} className={`ld-adm-game-toggle-card ${active ? 'is-on' : ''}`}>
                <div className="ld-adm-game-toggle-info">
                  <strong>{game.label}</strong>
                  <span>{game.desc}</span>
                </div>
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => handleToggleGame(game.key)}
                />
              </label>
            );
          })}
        </div>

        {status.message && <p className="ld-adm-alert is-success">{status.message}</p>}
        {status.error && <p className="ld-adm-alert is-error">{status.error}</p>}
      </div>

      <div className="ld-adm-card">
        <div className="ld-adm-card-head ld-adm-games-head">
          <div>
            <h3>Literature Quiz Questions ({questions.length})</h3>
            <p className="ld-adm-card-sub">
              Add, edit, or remove quiz questions and mark the correct answer.
            </p>
          </div>

          <div className="ld-adm-games-controls">
            <div className="ld-adm-filter-pills" role="tablist" aria-label="Preview language">
              <button
                type="button"
                role="tab"
                aria-selected={viewLang === 'en'}
                className={`ld-adm-filter-pill ${viewLang === 'en' ? 'is-selected' : ''}`}
                onClick={() => setViewLang('en')}
              >
                English
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewLang === 'bn'}
                className={`ld-adm-filter-pill ${viewLang === 'bn' ? 'is-selected' : ''}`}
                onClick={() => setViewLang('bn')}
              >
                বাংলা
              </button>
            </div>

            <button type="button" className="ld-adm-btn-secondary" onClick={openAiGenerator}>
              ✨ Generate with AI
            </button>

            <button type="button" className="ld-adm-btn-primary" onClick={openAddModal}>
              + Add Question
            </button>
          </div>
        </div>

        {questions.length === 0 ? (
          <p className="ld-adm-empty">No quiz questions yet. Click &ldquo;+ Add Question&rdquo; to create one.</p>
        ) : (
          <div className="ld-adm-quiz-list">
            {questions.map((item, idx) => {
              const loc = item[viewLang] || item.en || item.bn || {};
              const opts = loc.options || [];
              return (
                <div key={item.id || idx} className="ld-adm-quiz-item">
                  <div className="ld-adm-quiz-item-head">
                    <span className="ld-adm-quiz-num">Q{idx + 1}</span>
                    <span className="ld-adm-quiz-num">Stage {Number(item.stage) || 1}</span>
                    <strong className="ld-adm-quiz-q">{loc.q || 'Untitled question'}</strong>
                    <div className="ld-adm-action-group">
                      <button
                        type="button"
                        className="ld-adm-edit-btn"
                        onClick={() => openEditModal(idx)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="ld-adm-del-btn"
                        onClick={() => handleDeleteQuestion(idx)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="ld-adm-quiz-opts">
                    {opts.map((opt, oIdx) => (
                      <div
                        key={oIdx}
                        className={`ld-adm-quiz-opt ${Number(loc.answer) === oIdx ? 'is-correct' : ''}`}
                      >
                        <span className="ld-adm-quiz-opt-idx">{String.fromCharCode(65 + oIdx)}.</span>
                        <span>{opt}</span>
                        {Number(loc.answer) === oIdx && (
                          <span className="ld-adm-quiz-correct-tag">✓ Correct</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {aiModalOpen && (
        <div
          className="ld-adm-modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !aiLoading) setAiModalOpen(false);
          }}
        >
          <div
            className="ld-adm-quiz-modal ld-adm-ai-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ld-ai-quiz-modal-title"
          >
            <div className="ld-adm-modal-head">
              <div>
                <h3 id="ld-ai-quiz-modal-title">✨ Generate Literature Quiz with AI</h3>
                <p className="ld-adm-card-sub">
                  Auto-generate bilingual (English &amp; বাংলা) literature questions and edit them before saving.
                </p>
              </div>
              <button
                type="button"
                className="ld-adm-modal-close"
                aria-label="Close"
                disabled={aiLoading}
                onClick={() => setAiModalOpen(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleGenerateWithAi} className="ld-adm-quiz-form">
              <div className="ld-adm-field">
                <span>Target Stage (1 – 5)</span>
                <div
                  className="ld-adm-filter-pills ld-adm-stage-pills"
                  role="radiogroup"
                  aria-label="AI target stage"
                >
                  {[1, 2, 3, 4, 5].map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`ld-adm-filter-pill ${aiStage === st ? 'is-selected' : ''}`}
                      onClick={() => setAiStage(st)}
                    >
                      Stage {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ld-adm-field">
                <span>Number of Questions</span>
                <div className="ld-adm-filter-pills" role="radiogroup" aria-label="Question count">
                  {[3, 5, 8, 10].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      className={`ld-adm-filter-pill ${aiCount === cnt ? 'is-selected' : ''}`}
                      onClick={() => setAiCount(cnt)}
                    >
                      {cnt} Questions
                    </button>
                  ))}
                </div>
              </div>

              <label className="ld-adm-field">
                <span>Topic / Literary Focus (optional)</span>
                <input
                  type="text"
                  placeholder="e.g. Rabindranath Tagore, Bengali poetry, Tripura heritage..."
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                />
              </label>

              <div className="ld-adm-ai-presets">
                {[
                  'Bengali Literature',
                  'Tagore & Nazrul',
                  'Tripura Heritage & Writers',
                  'Indian & World Classics',
                ].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`ld-adm-filter-pill ${aiTopic === preset ? 'is-selected' : ''}`}
                    onClick={() => setAiTopic(preset)}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              {aiError && <p className="ld-adm-alert is-error">{aiError}</p>}

              <div className="ld-adm-modal-actions">
                <button
                  type="button"
                  className="ld-adm-btn-secondary"
                  disabled={aiLoading}
                  onClick={() => setAiModalOpen(false)}
                >
                  Close
                </button>
                <button type="submit" className="ld-adm-btn-primary" disabled={aiLoading}>
                  {aiLoading && <span className="ld-adm-spinner" aria-hidden="true" />}
                  <span>
                    {aiLoading
                      ? 'Generating...'
                      : aiResults.length > 0
                        ? 'Regenerate'
                        : 'Generate Questions'}
                  </span>
                </button>
              </div>
            </form>

            {aiResults.length > 0 && (
              <div className="ld-adm-ai-results">
                <div className="ld-adm-ai-results-head">
                  <strong>Generated Preview ({aiResults.length})</strong>
                  <div className="ld-adm-filter-pills" role="tablist" aria-label="AI preview language">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={aiPreviewLang === 'en'}
                      className={`ld-adm-filter-pill ${aiPreviewLang === 'en' ? 'is-selected' : ''}`}
                      onClick={() => setAiPreviewLang('en')}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={aiPreviewLang === 'bn'}
                      className={`ld-adm-filter-pill ${aiPreviewLang === 'bn' ? 'is-selected' : ''}`}
                      onClick={() => setAiPreviewLang('bn')}
                    >
                      বাংলা
                    </button>
                  </div>
                </div>

                <div className="ld-adm-quiz-list">
                  {aiResults.map((item, idx) => {
                    const loc = item[aiPreviewLang] || item.en || {};
                    const opts = loc.options || [];
                    return (
                      <div key={item.id || idx} className="ld-adm-quiz-item">
                        <div className="ld-adm-quiz-item-head">
                          <span className="ld-adm-quiz-num">AI #{idx + 1}</span>
                          <span className="ld-adm-quiz-num">Stage {Number(item.stage) || aiStage}</span>
                          <strong className="ld-adm-quiz-q">{loc.q}</strong>
                          <div className="ld-adm-action-group">
                            <button
                              type="button"
                              className="ld-adm-edit-btn"
                              onClick={() => openEditAiModal(idx)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="ld-adm-del-btn"
                              onClick={() => handleRemoveAiResult(idx)}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                        <div className="ld-adm-quiz-opts">
                          {opts.map((opt, oIdx) => (
                            <div
                              key={oIdx}
                              className={`ld-adm-quiz-opt ${Number(loc.answer) === oIdx ? 'is-correct' : ''}`}
                            >
                              <span className="ld-adm-quiz-opt-idx">
                                {String.fromCharCode(65 + oIdx)}.
                              </span>
                              <span>{opt}</span>
                              {Number(loc.answer) === oIdx && (
                                <span className="ld-adm-quiz-correct-tag">✓ Correct</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="ld-adm-modal-actions">
                  <button
                    type="button"
                    className="ld-adm-btn-primary"
                    disabled={saving}
                    onClick={handleSaveAiResults}
                  >
                    {saving && <span className="ld-adm-spinner" aria-hidden="true" />}
                    <span>Save {aiResults.length} Question{aiResults.length > 1 ? 's' : ''} to Quiz</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {modalOpen && (
        <div
          className="ld-adm-modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div
            className="ld-adm-quiz-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ld-quiz-modal-title"
          >
            <div className="ld-adm-modal-head">
              <div>
                <h3 id="ld-quiz-modal-title">
                  {editingAiIndex >= 0
                    ? `Edit Generated Question ${editingAiIndex + 1}`
                    : editingIndex >= 0
                      ? `Edit Question ${editingIndex + 1}`
                      : 'Add New Quiz Question'}
                </h3>
                <p className="ld-adm-card-sub">
                  Enter the question, 4 options, and select the correct answer.
                </p>
              </div>
              <button
                type="button"
                className="ld-adm-modal-close"
                aria-label="Close"
                onClick={() => setModalOpen(false)}
              >
                ×
              </button>
            </div>

            <div className="ld-adm-quiz-modal-lang">
              <div className="ld-adm-filter-pills" role="tablist" aria-label="Question language">
                <button
                  type="button"
                  role="tab"
                  aria-selected={modalLang === 'en'}
                  className={`ld-adm-filter-pill ${modalLang === 'en' ? 'is-selected' : ''}`}
                  onClick={() => setModalLang('en')}
                >
                  English
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={modalLang === 'bn'}
                  className={`ld-adm-filter-pill ${modalLang === 'bn' ? 'is-selected' : ''}`}
                  onClick={() => setModalLang('bn')}
                >
                  বাংলা
                </button>
              </div>
              <span className="ld-adm-card-sub">
                If you only fill one language, the other will auto-copy on save.
              </span>
            </div>

            <form onSubmit={handleSaveQuestion} className="ld-adm-quiz-form">
              <div className="ld-adm-field">
                <span>Stage (1 – 5)</span>
                <div
                  className="ld-adm-filter-pills ld-adm-stage-pills"
                  role="radiogroup"
                  aria-label="Question stage"
                >
                  {[1, 2, 3, 4, 5].map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`ld-adm-filter-pill ${
                        (draft.stage || 1) === st ? 'is-selected' : ''
                      }`}
                      onClick={() => setDraft((prev) => ({ ...prev, stage: st }))}
                    >
                      Stage {st}
                    </button>
                  ))}
                </div>
              </div>

              <label className="ld-adm-field">
                <span>Question ({modalLang === 'en' ? 'English' : 'বাংলা'})</span>
                <input
                  type="text"
                  placeholder="Enter the quiz question..."
                  value={draft[modalLang].q}
                  onChange={(e) => updateDraftField('q', e.target.value)}
                />
              </label>

              <div className="ld-adm-quiz-form-opts">
                {[0, 1, 2, 3].map((optIdx) => (
                  <div key={optIdx} className="ld-adm-quiz-form-opt-row">
                    <label className="ld-adm-quiz-radio" title="Mark as correct answer">
                      <input
                        type="radio"
                        name={`correct-opt-${modalLang}`}
                        checked={Number(draft[modalLang].answer) === optIdx}
                        onChange={() => updateDraftField('answer', optIdx)}
                      />
                      <span>Option {String.fromCharCode(65 + optIdx)}</span>
                    </label>
                    <input
                      type="text"
                      className="ld-adm-quiz-opt-input"
                      placeholder={`Enter option ${String.fromCharCode(65 + optIdx)}`}
                      value={draft[modalLang].options[optIdx]}
                      onChange={(e) => updateDraftOption(optIdx, e.target.value)}
                    />
                  </div>
                ))}
              </div>

              {modalError && <p className="ld-adm-alert is-error">{modalError}</p>}

              <div className="ld-adm-modal-actions">
                <button
                  type="button"
                  className="ld-adm-btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="ld-adm-btn-primary" disabled={saving}>
                  {saving && <span className="ld-adm-spinner" aria-hidden="true" />}
                  <span>
                    {editingAiIndex >= 0
                      ? 'Apply Changes'
                      : editingIndex >= 0
                        ? 'Save Question'
                        : 'Add Question'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
