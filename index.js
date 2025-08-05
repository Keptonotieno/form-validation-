
        // DOM Elements
        const form = document.getElementById('registrationForm');
        const steps = document.querySelectorAll('.form-step');
        const stepTabs = document.querySelectorAll('[id$="-tab"]');
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        const submitBtn = document.getElementById('submitBtn');
        const progressCircle = document.getElementById('progressCircle');
        const progressText = document.getElementById('progressText');
        const togglePassword = document.getElementById('togglePassword');
        const strengthMeter = document.getElementById('strengthMeter');
        const strengthText = document.getElementById('strengthText');

        // State Variables
        let currentStep = 0;
        const totalSteps = steps.length;
        let validFields = new Set();

        // Validation Rules
        const validationRules = {
            firstName: {
                required: true,
                minLength: 2,
                pattern: /^[a-zA-Z\s]+$/,
                message: 'First name must be at least 2 characters and contain only letters'
            },
            lastName: {
                required: true,
                minLength: 2,
                pattern: /^[a-zA-Z\s]+$/,
                message: 'Last name must be at least 2 characters and contain only letters'
            },
            dateOfBirth: {
                required: true,
                custom: (value) => {
                    const today = new Date();
                    const birth = new Date(value);
                    const age = today.getFullYear() - birth.getFullYear();
                    return age >= 13 && age <= 120;
                },
                message: 'You must be between 13 and 120 years old'
            },
            phone: {
                required: true,
                pattern: /^\+?[\d\s\-\(\)]{10,}$/,
                message: 'Please enter a valid phone number'
            },
            email: {
                required: true,
                pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Please enter a valid email address'
            },
            confirmEmail: {
                required: true,
                custom: (value) => value === document.getElementById('email').value,
                message: 'Email addresses do not match'
            },
            username: {
                required: true,
                minLength: 3,
                maxLength: 20,
                pattern: /^[a-zA-Z0-9_]+$/,
                message: 'Username must be 3-20 characters and contain only letters, numbers, and underscores'
            },
            password: {
                required: true,
                minLength: 8,
                custom: validatePassword,
                message: 'Password must meet all requirements'
            },
            confirmPassword: {
                required: true,
                custom: (value) => value === document.getElementById('password').value,
                message: 'Passwords do not match'
            },
            agreeTerms: {
                required: true,
                message: 'You must agree to the terms and conditions'
            }
        };

        // Initialize Form
        function initializeForm() {
            updateStepDisplay();
            updateProgress();
            addEventListeners();
        }

        // Add Event Listeners
        function addEventListeners() {
            // Form inputs
            form.querySelectorAll('input').forEach(input => {
                input.addEventListener('input', () => validateField(input));
                input.addEventListener('blur', () => validateField(input));
            });

            // Navigation buttons
            prevBtn.addEventListener('click', () => navigateStep(-1));
            nextBtn.addEventListener('click', () => navigateStep(1));
            submitBtn.addEventListener('click', handleSubmit);

            // Password toggle
            togglePassword.addEventListener('click', togglePasswordVisibility);

            // Real-time validation for specific fields
            document.getElementById('username').addEventListener('input', validateUsername);
            document.getElementById('password').addEventListener('input', validatePasswordStrength);
            document.getElementById('confirmEmail').addEventListener('input', () => {
                validateField(document.getElementById('confirmEmail'));
            });
            document.getElementById('confirmPassword').addEventListener('input', () => {
                validateField(document.getElementById('confirmPassword'));
            });
        }

        // Validate Field
        function validateField(field) {
            const rules = validationRules[field.id];
            if (!rules) return true;

            let isValid = true;
            let message = '';

            // Required validation
            if (rules.required && !field.value.trim()) {
                isValid = false;
                message = `${field.labels[0].textContent.replace(' *', '')} is required`;
            }

            // Pattern validation
            if (isValid && rules.pattern && !rules.pattern.test(field.value)) {
                isValid = false;
                message = rules.message;
            }

            // Length validation
            if (isValid && rules.minLength && field.value.length < rules.minLength) {
                isValid = false;
                message = rules.message;
            }

            if (isValid && rules.maxLength && field.value.length > rules.maxLength) {
                isValid = false;
                message = rules.message;
            }

            // Custom validation
            if (isValid && rules.custom && !rules.custom(field.value)) {
                isValid = false;
                message = rules.message;
            }

            // Update field state
            updateFieldState(field, isValid, message);
            return isValid;
        }

        // Update Field State
        function updateFieldState(field, isValid, message) {
            const validationIcon = field.parentElement.querySelector('.validation-icon');
            const feedback = field.parentElement.parentElement.querySelector('.invalid-feedback');

            // Remove existing classes
            field.classList.remove('is-valid', 'is-invalid');
            
            if (field.value.trim()) {
                if (isValid) {
                    field.classList.add('is-valid');
                    validFields.add(field.id);
                    if (validationIcon) {
                        validationIcon.innerHTML = '<i class="bi bi-check-circle-fill"></i>';
                    }
                } else {
                    field.classList.add('is-invalid');
                    validFields.delete(field.id);
                    if (validationIcon) {
                        validationIcon.innerHTML = '<i class="bi bi-x-circle-fill"></i>';
                    }
                    if (feedback) {
                        feedback.textContent = message;
                    }
                }
            } else {
                validFields.delete(field.id);
                if (validationIcon) {
                    validationIcon.innerHTML = '';
                }
            }

            updateProgress();
        }

        // Validate Username Requirements
        function validateUsername() {
            const username = document.getElementById('username').value;
            const requirements = document.querySelectorAll('[data-requirement]');
            
            requirements.forEach(req => {
                const requirement = req.dataset.requirement;
                let isMet = false;

                switch (requirement) {
                    case 'length':
                        isMet = username.length >= 3 && username.length <= 20;
                        break;
                    case 'alphanumeric':
                        isMet = /^[a-zA-Z0-9_]*$/.test(username);
                        break;
                }

                updateRequirement(req, isMet);
            });
        }

        // Validate Password
        function validatePassword(password) {
            const requirements = {
                minLength: password.length >= 8,
                uppercase: /[A-Z]/.test(password),
                lowercase: /[a-z]/.test(password),
                number: /\d/.test(password),
                special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
            };

            return Object.values(requirements).every(req => req);
        }

        // Validate Password Strength
        function validatePasswordStrength() {
            const password = document.getElementById('password').value;
            const requirements = document.querySelectorAll('#step3 [data-requirement]');
            
            let score = 0;
            const checks = {
                minLength: password.length >= 8,
                uppercase: /[A-Z]/.test(password),
                lowercase: /[a-z]/.test(password),
                number: /\d/.test(password),
                special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
            };

            requirements.forEach(req => {
                const requirement = req.dataset.requirement;
                const isMet = checks[requirement];
                updateRequirement(req, isMet);
                if (isMet) score++;
            });

            updatePasswordStrength(score);
        }

        // Update Requirement Display
        function updateRequirement(element, isMet) {
            const icon = element.querySelector('i');
            
            if (isMet) {
                element.classList.remove('unmet');
                element.classList.add('met');
                icon.className = 'bi bi-check-circle-fill';
            } else {
                element.classList.remove('met');
                element.classList.add('unmet');
                icon.className = 'bi bi-x-circle';
            }
        }

        // Update Password Strength Meter
        function updatePasswordStrength(score) {
            const percentage = (score / 5) * 100;
            strengthMeter.style.width = percentage + '%';

            let strength = 'Very Weak';
            let className = 'bg-danger';

            if (score >= 5) {
                strength = 'Very Strong';
                className = 'bg-success';
            } else if (score >= 4) {
                strength = 'Strong';
                className = 'bg-info';
            } else if (score >= 3) {
                strength = 'Good';
                className = 'bg-warning';
            } else if (score >= 2) {
                strength = 'Fair';
                className = 'bg-warning';
            }

            strengthMeter.className = `progress-bar ${className}`;
            strengthText.textContent = strength;
            strengthText.className = className.replace('bg-', 'text-');
        }

        // Navigate Steps
        function navigateStep(direction) {
            if (direction === 1 && !validateCurrentStep()) {
                return;
            }

            currentStep += direction;
            currentStep = Math.max(0, Math.min(currentStep, totalSteps - 1));
            
            updateStepDisplay();
            updateProgress();
        }

        // Validate Current Step
        function validateCurrentStep() {
            const currentStepElement = steps[currentStep];
            const inputs = currentStepElement.querySelectorAll('input[required]');
            let isValid = true;

            inputs.forEach(input => {
                if (!validateField(input)) {
                    isValid = false;
                }
            });

            return isValid;
        }

        // Update Step Display
        function updateStepDisplay() {
            // Show/hide steps
            steps.forEach((step, index) => {
                step.classList.toggle('active', index === currentStep);
            });

            // Update tab states
            stepTabs.forEach((tab, index) => {
                tab.classList.toggle('active', index === currentStep);
                if (index < currentStep) {
                    tab.classList.add('text-success');
                } else {
                    tab.classList.remove('text-success');
                }
            });

            // Update navigation buttons
            prevBtn.style.display = currentStep === 0 ? 'none' : 'inline-block';
            nextBtn.style.display = currentStep === totalSteps - 1 ? 'none' : 'inline-block';
            submitBtn.style.display = currentStep === totalSteps - 1 ? 'inline-block' : 'none';
        }

        // Update Progress
        function updateProgress() {
            const totalFields = form.querySelectorAll('input[required]').length;
            const completedFields = validFields.size;
            const percentage = Math.round((completedFields / totalFields) * 100);
            
            // Update progress circle
            const circumference = 2 * Math.PI * 26;
            const offset = circumference - (percentage / 100) * circumference;
            progressCircle.style.strokeDashoffset = offset;
            progressText.textContent = percentage + '%';

            // Update progress circle color
            if (percentage >= 100) {
                progressCircle.style.stroke = '#198754';
            } else if (percentage >= 75) {
                progressCircle.style.stroke = '#20c997';
            } else if (percentage >= 50) {
                progressCircle.style.stroke = '#ffc107';
            } else {
                progressCircle.style.stroke = '#dc3545';
            }
        }

        // Toggle Password Visibility
        function togglePasswordVisibility() {
            const passwordField = document.getElementById('password');
            const icon = togglePassword.querySelector('i');
            
            if (passwordField.type === 'password') {
                passwordField.type = 'text';
                icon.className = 'bi bi-eye-slash';
            } else {
                passwordField.type = 'password';
                icon.className = 'bi bi-eye';
            }
        }

        // Handle Form Submission
        function handleSubmit(e) {
            e.preventDefault();
            
            if (!validateCurrentStep()) {
                return;
            }

            // Show success modal
            const modal = new bootstrap.Modal(document.getElementById('successModal'));
            modal.show();

            // Reset form after modal is hidden
            document.getElementById('successModal').addEventListener('hidden.bs.modal', () => {
                form.reset();
                currentStep = 0;
                validFields.clear();
                updateStepDisplay();
                updateProgress();
                
                // Reset all field states
                form.querySelectorAll('input').forEach(input => {
                    input.classList.remove('is-valid', 'is-invalid');
                    const validationIcon = input.parentElement.querySelector('.validation-icon');
                    if (validationIcon) {
                        validationIcon.innerHTML = '';
                    }
                });

                // Reset password strength
                strengthMeter.style.width = '0%';
                strengthText.textContent = 'Weak';
                
                // Reset requirements
                document.querySelectorAll('.field-requirement').forEach(req => {
                    req.classList.remove('met');
                    req.classList.add('unmet');
                    req.querySelector('i').className = 'bi bi-x-circle';
                });
            }, { once: true });
        }

        // Initialize the form when DOM is loaded
        document.addEventListener('DOMContentLoaded', initializeForm);