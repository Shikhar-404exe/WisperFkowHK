import { useState } from 'react';
import {
  Check,
  Edit3,
  Info,
  Minus,
  Plus,
  PlusCircle,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  buildMealAssumptions,
  calculateItemNutrition,
  calculateMealTotals,
  formatQuantity,
  INDIAN_FOOD_LIST,
  INDIAN_FOODS,
} from '../data/indianFoods';
import { FolkRosette } from './FolkArt';
import type { AnalysisMode, DetectedFoodItem, FoodId } from '../types/nutrition';

interface MealSummaryCardProps {
  mealName: string;
  originalDescription: string;
  items: DetectedFoodItem[];
  analysisMode: AnalysisMode;
  statusNote?: string;
  unmatchedFoods: string[];
  onChangeMealName: (name: string) => void;
  onChangeItems: (items: DetectedFoodItem[]) => void;
  onEditDescription: () => void;
  onConfirmSave: () => void;
  onDiscard: () => void;
}

export function MealSummaryCard({
  mealName,
  originalDescription,
  items,
  analysisMode,
  statusNote,
  unmatchedFoods,
  onChangeMealName,
  onChangeItems,
  onEditDescription,
  onConfirmSave,
  onDiscard,
}: MealSummaryCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [foodToAdd, setFoodToAdd] = useState<FoodId>('roti');

  const totals = calculateMealTotals(items);
  const assumptions = buildMealAssumptions(items);

  const updateQuantity = (index: number, delta: number) => {
    const next = items.map((item, idx) => {
      if (idx !== index) return item;
      const updated = Math.max(0.5, Math.min(20, Math.round((item.quantity + delta) * 2) / 2));
      return { ...item, quantity: updated };
    });
    onChangeItems(next);
  };

  const toggleGhee = (index: number) => {
    const next = items.map((item, idx) =>
      idx === index ? { ...item, withGhee: !item.withGhee } : item
    );
    onChangeItems(next);
  };

  const removeItem = (index: number) => {
    onChangeItems(items.filter((_, idx) => idx !== index));
  };

  const addItem = () => {
    const existingIndex = items.findIndex((i) => i.foodId === foodToAdd);
    if (existingIndex >= 0) {
      updateQuantity(existingIndex, 1);
      return;
    }
    onChangeItems([...items, { foodId: foodToAdd, quantity: 1, withGhee: false }]);
  };

  return (
    <section
      id="log-meal-section"
      className="paper-card summary-card"
      aria-labelledby="meal-summary-heading"
    >
      <div className="summary-header">
        <div className="summary-title-area">
          <div className="summary-badges">
            <span className={`mode-tag ${analysisMode === 'ai' ? 'is-ai' : 'is-demo'}`}>
              <Sparkles size={12} />
              {analysisMode === 'ai' ? 'LIVE AI UNDERSTANDING' : 'DEMO MODE PARSER'}
            </span>
            <span className="estimate-tag">Estimated nutrition</span>
          </div>

          {isEditing ? (
            <input
              type="text"
              className="meal-name-input"
              value={mealName}
              onChange={(e) => onChangeMealName(e.target.value)}
              aria-label="Meal name"
            />
          ) : (
            <h2 id="meal-summary-heading" className="summary-meal-name">
              {mealName}
            </h2>
          )}
          <p className="summary-original-text">&ldquo;{originalDescription}&rdquo;</p>
        </div>

        <button
          type="button"
          className="btn-folk btn-folk-outline btn-folk-sm"
          onClick={() => setIsEditing((prev) => !prev)}
        >
          <Edit3 size={14} />
          <span>{isEditing ? 'DONE EDITING' : 'EDIT MEAL'}</span>
        </button>
      </div>

      {/* Macro Strip */}
      <div className="macro-grid">
        <div className="macro-box is-calories">
          <span className="macro-label">Estimated Calories</span>
          <strong className="macro-value">{totals.calories}</strong>
          <span className="macro-unit">kcal</span>
        </div>
        <div className="macro-box is-protein">
          <span className="macro-label">Protein</span>
          <strong className="macro-value">{totals.protein}g</strong>
          <span className="macro-unit">approx.</span>
        </div>
        <div className="macro-box">
          <span className="macro-label">Carbs</span>
          <strong className="macro-value">{totals.carbs}g</strong>
          <span className="macro-unit">approx.</span>
        </div>
        <div className="macro-box">
          <span className="macro-label">Fat</span>
          <strong className="macro-value">{totals.fat}g</strong>
          <span className="macro-unit">approx.</span>
        </div>
      </div>

      {/* Detected Foods */}
      <div className="detected-foods-section">
        <div className="detected-header">
          <h3>
            <FolkRosette size={13} />
            DETECTED FOODS &amp; PORTIONS
          </h3>
          <button type="button" className="text-link" onClick={onEditDescription}>
            Edit text description
          </button>
        </div>

        {items.length === 0 ? (
          <div className="empty-items-box">
            No foods selected. Add a food below or edit your meal description.
          </div>
        ) : (
          <ul className="detected-list">
            {items.map((item, idx) => {
              const food = INDIAN_FOODS[item.foodId];
              const itemStats = calculateItemNutrition(item);
              return (
                <li key={`${item.foodId}-${idx}`} className="detected-item">
                  <div className="detected-item-main">
                    <div>
                      <div className="detected-item-title">
                        <strong>
                          {formatQuantity(item.quantity)} &times; {food.name}
                        </strong>
                        <span className="hindi-tag">{food.hindiName}</span>
                      </div>
                      <div className="detected-item-sub">
                        {food.servingLabel} ({food.servingGrams})
                        {item.withGhee && food.supportsGhee ? ' • + ghee/oil' : ''}
                      </div>
                    </div>

                    <div className="detected-item-macros">
                      <strong>{itemStats.calories} kcal</strong>
                      <span>{itemStats.protein}g protein</span>
                    </div>
                  </div>

                  {isEditing && (
                    <div className="detected-item-controls">
                      <div className="qty-stepper" aria-label={`Adjust quantity for ${food.name}`}>
                        <button
                          type="button"
                          onClick={() => updateQuantity(idx, -0.5)}
                          disabled={item.quantity <= 0.5}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>
                        <span>{formatQuantity(item.quantity)}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(idx, 0.5)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      {food.supportsGhee && (
                        <label className="ghee-toggle">
                          <input
                            type="checkbox"
                            checked={item.withGhee}
                            onChange={() => toggleGhee(idx)}
                          />
                          <span>Includes ghee / oil (+45 kcal)</span>
                        </label>
                      )}

                      <button
                        type="button"
                        className="btn-remove-item"
                        onClick={() => removeItem(idx)}
                        aria-label={`Remove ${food.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {isEditing && (
          <div className="add-food-row">
            <select
              value={foodToAdd}
              onChange={(e) => setFoodToAdd(e.target.value as FoodId)}
              className="add-food-select"
              aria-label="Add another Indian food"
            >
              {INDIAN_FOOD_LIST.map((food) => (
                <option key={food.id} value={food.id}>
                  {food.name} ({food.servingLabel})
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn-folk btn-folk-outline btn-folk-sm"
              onClick={addItem}
            >
              <PlusCircle size={15} />
              <span>ADD FOOD</span>
            </button>
          </div>
        )}
      </div>

      {unmatchedFoods.length > 0 && (
        <div className="notice-banner is-warning">
          <Info size={16} />
          <span>
            Not included in this estimate (outside our 12-food MVP dataset):{' '}
            <strong>{unmatchedFoods.join(', ')}</strong>.
          </span>
        </div>
      )}

      {/* Assumptions */}
      <div className="assumptions-box">
        <div className="assumptions-title">
          <Info size={14} />
          <span>Serving assumptions &amp; calculation note</span>
        </div>
        {statusNote && <p className="assumptions-status">{statusNote}</p>}
        <ul>
          {assumptions.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      </div>

      {/* Actions */}
      <div className="summary-actions">
        <button type="button" className="btn-clear" onClick={onDiscard}>
          <X size={15} />
          Cancel
        </button>
        <div className="summary-actions-right">
          {!isEditing && (
            <button
              type="button"
              className="btn-folk btn-folk-outline btn-folk-sm"
              onClick={() => setIsEditing(true)}
            >
              <Edit3 size={14} />
              <span>EDIT MEAL</span>
            </button>
          )}
          <button
            type="button"
            className="btn-folk btn-folk-primary"
            onClick={onConfirmSave}
            disabled={items.length === 0}
          >
            <span className="btn-circle-badge">
              <Check size={14} color="#1B6B5C" strokeWidth={2.8} />
            </span>
            <span>CONFIRM AND SAVE</span>
          </button>
        </div>
      </div>
    </section>
  );
}
