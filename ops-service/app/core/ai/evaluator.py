def apply_tone(text, tone_config):
    """Apply tone transformation to text"""
    # Parse JSON string if needed
    if isinstance(tone_config, str):
        import json
        try:
            tone_config = json.loads(tone_config)
        except:
            return text
    
    if isinstance(tone_config, dict) and 'tone' in tone_config:
        tone = tone_config['tone']
        if 'executive' in tone.lower():
            # Add executive tone markers
            return f"Executive Summary: {text.strip()}"
    return text


def apply_vocabulary(text, vocab_config):
    """Apply vocabulary preferences to text"""
    if isinstance(vocab_config, str):
        import json
        try:
            vocab_config = json.loads(vocab_config)
        except:
            return text
    
    if isinstance(vocab_config, dict):
        # Simple vocabulary replacement
        result = text
        if 'avoid' in vocab_config:
            for word in vocab_config['avoid']:
                # Replace avoided words with preferred alternatives if available
                if 'prefer' in vocab_config and len(vocab_config['prefer']) > 0:
                    result = result.replace(word, vocab_config['prefer'][0])
                else:
                    result = result.replace(word, '')
        return result
    return text


def apply_formatting(text, style_config):
    """Apply formatting style to text"""
    if isinstance(style_config, str):
        import json
        try:
            style_config = json.loads(style_config)
        except:
            return text
    
    if isinstance(style_config, dict):
        result = text
        if style_config.get('use_sections'):
            # Add section headers
            result = f"## Analysis\n\n{result}"
        if style_config.get('use_bullets'):
            # Convert numbered lists to bullets where appropriate
            lines = result.split('\n')
            formatted_lines = []
            for line in lines:
                if line.strip().startswith(('1.', '2.', '3.', '4.', '5.')):
                    # Convert to bullet
                    formatted_lines.append('•' + line[2:])
                else:
                    formatted_lines.append(line)
            result = '\n'.join(formatted_lines)
        return result
    return text


def apply_reasoning(text, reasoning_config):
    """Apply reasoning structure to text"""
    # Parse JSON string if needed
    if isinstance(reasoning_config, str):
        import json
        try:
            reasoning_config = json.loads(reasoning_config)
        except:
            return text
    
    if isinstance(reasoning_config, dict):
        if reasoning_config.get('structure') == 'step-by-step':
            # Add step-by-step structure
            lines = [line.strip() for line in text.strip().split('\n') if line.strip()]
            structured = "Step-by-step analysis:\n"
            for i, line in enumerate(lines, 1):
                structured += f"{i}. {line}\n"
            if reasoning_config.get('include_rationale'):
                structured += "\nRationale: Based on current shipment status and SLA metrics."
            return structured
    return text


def evaluate_rules(text, context, rules, brand_voice):
    output = text

    # Apply brand voice first
    if brand_voice:
        if brand_voice.tone:
            output = apply_tone(output, {'tone': brand_voice.tone})
        if brand_voice.vocabulary:
            output = apply_vocabulary(output, brand_voice.vocabulary)
        if brand_voice.style:
            output = apply_formatting(output, brand_voice.style)

    # Apply rules
    for rule in rules:
        category = rule.category.value if hasattr(rule.category, 'value') else str(rule.category)
        if category == "tone":
            output = apply_tone(output, rule.action)
        elif category == "vocabulary":
            output = apply_vocabulary(output, rule.action)
        elif category == "formatting":
            output = apply_formatting(output, rule.action)
        elif category == "reasoning":
            output = apply_reasoning(output, rule.action)

    return output